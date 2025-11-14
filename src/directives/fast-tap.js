export const vFastTap = {
  mounted(el, binding) {
    const handler = binding.value || (() => {});
    let prev = 0;
    const delay = binding.arg ? Number(binding.arg) : 260;   // 默认 260 ms 内只响应一次

    const onTouchend = (e) => {
      e.preventDefault();          // 阻止 ghost click
      const now = Date.now();
      if (now - prev > delay) {
        prev = now;
        handler(e);
      }
    };

    el._fastTapHandler = onTouchend;
    el.addEventListener('touchend', onTouchend, { passive: false });
  },
  unmounted(el) {
    el.removeEventListener('touchend', el._fastTapHandler);
  }
};