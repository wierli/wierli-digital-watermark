package main

import (
	"context"
	"strings"

	"go.uber.org/zap"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx    context.Context
	logger *zap.Logger
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// SetLogger sets the zap logger instance
func (a *App) SetLogger(logger *zap.Logger) {
	a.logger = logger
}

// startup is called at application startup
func (a *App) startup(ctx context.Context) {
	// Perform your setup here
	a.ctx = ctx

	a.logger.Info("应用程序启动")

	// 监听文件拖放事件（Wails 2.x API）
	runtime.OnFileDrop(ctx, func(x, y int, paths []string) {
		a.logger.Info("检测到文件拖放", zap.Int("x", x), zap.Int("y", y), zap.Any("paths", paths))
		if len(paths) > 0 {
			filePath := paths[0]
			// 检查是否为PSD文件
			if strings.HasSuffix(strings.ToLower(filePath), ".psd") {
				a.logger.Info("接收到PSD文件", zap.String("filePath", filePath))
				// 通过事件将文件路径发送到前端
				//runtime.EventsEmit(ctx, "wails:file-drop", x, y, paths)
			} else {
				a.logger.Warn("不是PSD文件", zap.String("filePath", filePath))
			}
		}
	})

}

// domReady is called after front-end resources have been loaded
func (a App) domReady(ctx context.Context) {
	a.logger.Info("前端资源加载完成")
}

// beforeClose is called when the application is about to quit,
// either by clicking the window close button or calling runtime.Quit.
// Returning true will cause the application to continue, false will continue shutdown as normal.
func (a *App) beforeClose(ctx context.Context) (prevent bool) {
	a.logger.Info("应用程序即将关闭")

	return false
}

// shutdown is called at application termination
func (a *App) shutdown(ctx context.Context) {
	a.logger.Info("应用程序终止")
}
