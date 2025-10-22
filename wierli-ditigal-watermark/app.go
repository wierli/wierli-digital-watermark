package main

import (
	"context"
	"fmt"
	"strings"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// App struct
type App struct {
	ctx context.Context
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{}
}

// startup is called at application startup
func (a *App) startup(ctx context.Context) {
	// Perform your setup here
	a.ctx = ctx

	// 监听文件拖放事件（Wails 2.x API）
	runtime.OnFileDrop(ctx, func(x, y int, paths []string) {
		fmt.Println("后端检测到文件拖放:", paths)
		if len(paths) > 0 {
			filePath := paths[0]
			// 检查是否为PSD文件
			if strings.HasSuffix(strings.ToLower(filePath), ".psd") {
				fmt.Println("接收到PSD文件:", filePath)
				// 通过事件将文件路径发送到前端
				//runtime.EventsEmit(ctx, "wails:file-drop", x, y, paths)
			} else {
				fmt.Println("不是PSD文件:", filePath)
			}
		}
	})

}

// domReady is called after front-end resources have been loaded
func (a App) domReady(ctx context.Context) {
	// Add your action here
}

// beforeClose is called when the application is about to quit,
// either by clicking the window close button or calling runtime.Quit.
// Returning true will cause the application to continue, false will continue shutdown as normal.
func (a *App) beforeClose(ctx context.Context) (prevent bool) {
	return false
}

// shutdown is called at application termination
func (a *App) shutdown(ctx context.Context) {
	// Perform your teardown here
}
