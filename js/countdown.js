// 倒计时模块
const countdownModule = {
  count: 10,
  timer: null,

  start() {
    if (this.timer) return;
    this.tick();
  },

  tick() {
    const el = document.getElementById('countdown');
    el.textContent = this.count;

    if (this.count > 0) {
      this.timer = setTimeout(() => {
        this.count--;
        this.tick();
      }, 1000);
    } else {
      alert("时间到！");
      this.timer = null;
    }
  },

  reset() {
    this.count = 10;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    document.getElementById('countdown').textContent = '10';
  }
};