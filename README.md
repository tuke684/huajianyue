# 花间月 · 精灵之旅

从樱花树下出发，化身精灵，飞过晚霞中的海面、灯火通明的小镇和云端的城堡。

**[下载《花间月 · 精灵之旅》](https://github.com/tuke684/huajianyue/raw/refs/heads/main/outputs/花间月·精灵之旅.html)**  
下载后双击 HTML 文件，就可以离线游玩。推荐使用支持 WebGL 2 的 Chrome 或 Edge 浏览器。设备无法启动 3D 时，会自动打开六张实景照片。

![樱花树下的晚霞](outputs/精灵之旅预览.png)

## 先看风景

- 点底部的「自动漫游」，精灵会带你游览 20 个地点，约 11 分钟后回到樱花树下。
- 点左上角的「星图」，选择地点自动飞过去，或点「去看流星」直达海上观景点。
- 点右上角的月亮或太阳切换天色。点山景图标隐藏精灵和按钮，轻点画面即可恢复。

![银河与海上的流星](outputs/星夜海面.png)

## 自由飞行

电脑上用 W、A、S、D 控制方向，拖动画面转向。空格上升，Q 下降，按住 Shift 加速。手机上用左侧摇杆飞行，右侧箭头调整高度。

## 继续制作

成品、预览图在 `outputs` 目录。源码与美术资源在 [work/solstice](work/solstice/README.md)。安装 Node.js 后，在仓库根目录依次执行以下命令。

```sh
npm ci --prefix work
node work/solstice/pack.cjs
node work/solstice/routes.cjs
```

打开生成的 `work/solstice/stage.html` 预览。更多细节见[扩展和测试说明](work/solstice/README.md)。
