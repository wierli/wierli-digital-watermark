package main

import (
	"context"
	"os"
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

	// 监听 前端发回来的PSD文件buffer数据 进行保存
	runtime.EventsOn(ctx, "save-PSD-buffer", func(optionalData ...interface{}) {
		a.logger.Info("接收到PSD文件buffer数据")
		// 检查参数数量
		if len(optionalData) < 2 {
			a.logger.Warn("接收到的数据不完整", zap.Int("dataCount", len(optionalData)))
			return
		}
		// 类型断言并检查
		buffer, ok1 := optionalData[0].([]uint8)
		filePath, ok2 := optionalData[1].(string)
		if !ok1 || !ok2 {
			a.logger.Error("数据类型断言失败",
				zap.Bool("bufferOK", ok1),
				zap.Bool("pathOK", ok2),
				zap.Any("optionalData", optionalData))
			return
		}

		// 将buffer数据保存到filePath文件路径
		err := saveBufferToFile(buffer, filePath)
		if err != nil {
			a.logger.Error("保存文件失败", zap.Error(err), zap.String("filePath", filePath))
		} else {
			a.logger.Info("文件保存成功", zap.String("filePath", filePath))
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

// 将buffer数据保存到指定文件路径
func saveBufferToFile(buffer []uint8, filePath string) error {
	// 实现保存逻辑
	file, err := os.Create(filePath)
	if err != nil {
		return err
	}
	defer file.Close()

	_, err = file.Write(buffer)
	return err
}
