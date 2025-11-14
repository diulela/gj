declare const mini_app_web_msg: any;

import * as pub from "./pubsub";
let imAdapterPromise: any = {}

const detectDeviceByMediaQuery = () => {
  return window.matchMedia('only screen and (max-width: 768px)').matches
}

declare global {
  interface Window {
    miniAppCallWeb: any;
  }
}

//登录后回掉
const onlogin = (datas: any, key: string) => {
  let token = datas.chat_token;
  console.log(token, "登录后的token");
  (window as any).token = token;
  imAdapterPromise?.[key] && imAdapterPromise?.[key]?.(token)
  imAdapterPromise[key] = null
  return token;
};

// 相机
const onAlbum = (filedata: any, key: string) => {
  console.log(`output->data---onAlbum`, filedata);
  (window as any).filedata = filedata;
  imAdapterPromise?.[key] && imAdapterPromise?.[key]?.(filedata)
  imAdapterPromise[key] = null
  return;
};

// 相机
const initAppData = (datas: any, key: string) => {
  console.log(`output->data---initAppData`, datas);
  (window as any).thirdAppDate = datas;
  imAdapterPromise?.[key] && imAdapterPromise?.[key]?.(datas)
  imAdapterPromise[key] = null
  return;
};

// 文件
const fileChoose = (file_data: any, key: string) => {
  console.log(`output->data---fileChoose`, file_data, "fff");
  (window as any).file_data = file_data;
  return;
};

// 查看文件
const viewFile = (file_data: any) => {
  console.log(`output->data---viewFile`, file_data, "fff");
  (window as any).file_data = file_data;
  return;
};

// 保存图片
const saveImage = (file_data: any) => {
  console.log(`output->data---saveImage`, file_data, "fff");
  (window as any).file_data = file_data;
  return;
};

// 导出文件
const saveFile = (file_data: any) => {
  console.log(`output->data---saveFile`, file_data);
  (window as any).file_data = file_data;
  return;
};



class ImAdapter {
  constructor() {
  }

  static js_channel(json: any) {
    // 图片上传状态
    console.log('---json---', json)
    if (json && typeof json === 'string') {
      json = JSON.parse(json)
    }
    if (json.take_photo_ok) {
      return
    }
    switch (json["func"]) {
      case "chat_login":
        onlogin(json, 'chat_login');
        break;
      case "take_photo":
        onAlbum(json, 'take_photo');
        break;
      case "take_file":
        fileChoose(json, 'take_file');
        break;
      case "is_mini":
        initAppData(json, 'is_mini');
        break;
    }
  };

  static inApp(): boolean {
    if (detectDeviceByMediaQuery()) {
      try {
        mini_app_web_msg;
        return true
      } catch (error) {
        return false;
      }
    } else {
      try {
        ; (window as any).webkit.messageHandlers.mini_app_web_msg;
        return true;
      } catch (e) {
        e; // => ReferenceError
        try {
          mini_app_web_msg;
          return true
        } catch (error) {
          return false;
        }
      }
    }
  };

  static app_call(func: string, info: any, promsfun?: any) {
    if (detectDeviceByMediaQuery()) {
      try {
        mini_app_web_msg;
        console.log("mini_app_web_msg 存在");
      } catch (e) {
        e; // => ReferenceError
        console.log("mini_app_web_msg 定义");
      } finally {
      }
    } else {
      try {
        ; (window as any).webkit.messageHandlers.mini_app_web_msg;
        console.log("webkit mini_app_web_msg 存在");
      } catch (e) {
        e; // => ReferenceError
        try {
          mini_app_web_msg;
          console.log("mini_app_web_msg 存在");
        } catch (e) {
          e; // => ReferenceError
          console.log("mini_app_web_msg 定义");
        } finally {
        }
      }
    }
    // '{"func":"chat_login","uid":2,"chat_token":"abc"}'
    info.func = func;
    if (promsfun) {
      imAdapterPromise[func] = promsfun
    }
    if ((window as any).webkit?.messageHandlers?.mini_app_web_msg) {
      (window as any).webkit.messageHandlers?.mini_app_web_msg?.postMessage(JSON.stringify(info));
    } else {
      (window as any).mini_app_web_msg?.postMessage(JSON.stringify(info));
    }
  };

  //发起登录
  static dologin(pid: string): Promise<any> {
    var datas = { pf_code: pid };
    return new Promise(resolve => {
      this.app_call("chat_login", datas, resolve);
    })
  };

  //发起相机
  static camara(num?: number): any {
    console.log(`output->发起相机`);
    var datas = {
      photo_typ: 1,
      req_id: num || 1
    };
    return new Promise(resolve => {
      this.app_call("take_photo", datas, resolve);
    })
  };

  //发起文件
  static fileupload() {
    console.log(`output->发起文件`);
    var datas = {};
    return new Promise(resolve => {
      this.app_call("take_file", datas, resolve);
    })
  };

  //查看文件
  static fileView(file_url: string, file_name: string) {
    console.log(`output->查看文件`, file_name);
    let datas = {
      file_url: file_url,
      file_name: file_name,
    };
    return new Promise(resolve => {
      this.app_call("view_file", datas, resolve);
    })
  };

  //保存图片
  static imageSave(image_url: string) {
    console.log(`output->保存图片`, image_url);
    var datas = {
      image_url: image_url,
    };
    return new Promise(resolve => {
      this.app_call("save_image", datas, resolve);
    })
  };

  // 导出文件
  static fileExport(listJson: any, file_name: string) {
    console.log(`output->导出文件`, listJson, file_name);
    var datas = {
      file_data: listJson,
      file_name,
    };
    return new Promise(resolve => {
      this.app_call("save_file", datas, resolve);
    })
  };

  //标题
  static setTitle(title: string) {
    console.log(`output->设置标题`);
    var datas = {
      title: title
    };
    return new Promise(resolve => {
      this.app_call("set_title", datas, resolve);
    })
  };

  //告诉app是否是小程序
  static Init(pid: string) {
    var datas = { pf_code: pid };
    return new Promise(resolve => {
      this.app_call("is_mini", datas, resolve);
    })
  };
}
// try {
//   ImAdapter.Init("family")
// } catch (error) {
//   console.log('---ImAdapter---', error)
// }
window.miniAppCallWeb = ImAdapter.js_channel;

export {
  ImAdapter
}
