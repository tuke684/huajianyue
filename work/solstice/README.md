# 花间月 · 精灵之旅

成品在 [花间月·精灵之旅.html](../../outputs/花间月·精灵之旅.html)。这个 HTML 自带 3D 引擎、材质、天穹和六张备用风景照。打开成品无需启动服务器。创作时使用的原始资源保留在 `art` 目录。

## 继续制作

在本目录使用 Node.js 执行 `node pack.cjs` 即可生成 `stage.html`。构建使用上级目录 `package.json` 中的 Three.js 和 esbuild。构建不会改动已交付的成品。先在浏览器打开 `stage.html` 检查，再用通过测试的文件更新成品。

`pack.cjs` 中的 `modules` 列表就是实际的加载顺序。新增模块应加在使用它的模块之前。其他用于诊断或一次性调整的脚本不参与打包。游戏里的方向为向东增加 X 坐标，向南增加 Z 坐标，高度使用 Y 坐标。

### 增加新的岛屿

1. 在 `land.js` 的 `sites` 末尾追加一行，沿用已有行的字段顺序。保留旧地点的顺序，星图会使用原有下标恢复本地收集记录。
2. 在 `places.js` 的 `place` 中连接新的地标生成函数。调用 `top` 求地面高度，按材质使用 `part` 合并静态构件。可参照 `gardens.js` 或 `beacon.js`。
3. 在 `vista.js` 设定抵达时的取景。调整 `route.js` 中的地标高度和航线途经点，特别注意连接最后一站与初樱岸的返程。如果不指定途经点，系统会尝试自动计算直飞路径。
4. 检查 `play.js` 中星图的位置，避免新地名遮住其他岛屿。扩大世界边界时同时调整 `geography.js`、`sea.js` 的浅滩贴图范围、相机裁切距离和飞行边界。

### 沿用现有风景

- 改天空、太阳、月亮和流星时，查看 `sky.js` 与 `light.js`。时间和天体位置与海面共用。
- 改波浪、海底、岸石和植被时，查看 `spectrum.js`、`sea.js`、`beach.js`、`stone.js`、`plants.js` 与 `meadow.js`。
- 改精灵、飘花和星尘时，查看 `sylph.js` 与 `motes.js`。
- 交互和样式在 `shell.html`、`play.js` 与 `serenity.js`。不支持 WebGL 2 的设备使用 `postcards.js` 读取本地照片。
- 风景图的创作描述保存在 `prompts.txt`。三维引擎许可和素材描述也会写入成品。

## 本地验证

用 `node routes.cjs` 计算航线，用 `node look.cjs shore nshore tour` 检查打包后的日落、星夜及环线。新增地点后同步更新测试里基于 20 个地点的数量和断言。

`node release.cjs phone` 与 `node release.cjs wide` 在离线浏览器环境测试触控布局和桌面布局。`node album.cjs` 测试没有 WebGL 时的相册。这三条命令默认检查成品，设置环境变量 `TESTSTAGE=1` 可先检查 `stage.html`。

`node journey.cjs` 用加速的浏览器帧时钟连续渲染成品的完整环线，途中切换天色，输出每一站的画面和 `check/trip.json`。
