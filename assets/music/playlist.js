/* 公开背景音乐清单：所有访客都会读取此文件，最多 10 首，按数组顺序循环播放。
 *
 * 发布步骤：
 * 1. 把你拥有发布权的音频文件复制到 assets/music/（推荐 mp3 / m4a / wav）。
 * 2. 在下方 tracks 中逐首填写名称、类型与相对路径。
 * 3. 保存后重新上传整个网站目录即可。
 *
 * 示例：
 * tracks: [
 *   { id: "track-01", name: "Song Name", type: "audio/mpeg", src: "assets/music/song-name.mp3" },
 *   { id: "track-02", name: "Another Song", type: "audio/mp4", src: "assets/music/another-song.m4a" }
 * ]
 */
window.PORTFOLIO_PUBLIC_PLAYLIST = {
  tracks: []
};
