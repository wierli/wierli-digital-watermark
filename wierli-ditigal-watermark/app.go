package main

import (
	"context"
	"encoding/base64"
	"fmt"
	"os"
	"strings"
	"time"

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
		runtime.LogPrint(a.ctx, "接收到PSD文件buffer数据")
		a.logger.Info("接收到PSD文件buffer数据")

		// 检查参数数量
		if len(optionalData) < 3 {
			runtime.LogPrint(a.ctx, "接收到的数据不完整")
			a.logger.Warn("接收到的数据不完整", zap.Int("dataCount", len(optionalData)))
			return
		}
		// 类型断言并检查

		bufferstr, ok1 := optionalData[0].(string)
		runtime.LogPrint(a.ctx, fmt.Sprintf("optionalData[0]类型: %T", optionalData[0]))
		filePath, ok2 := optionalData[1].(string)
		runtime.LogPrint(a.ctx, "filePath:"+filePath)
		//runtime.LogPrint(a.ctx, "bufferstr:"+bufferstr)
		if !ok1 || !ok2 {
			runtime.LogPrint(a.ctx, "数据类型断言失败")
			a.logger.Error("数据类型断言失败",
				zap.Bool("bufferOK", ok1),
				zap.Bool("pathOK", ok2),
				zap.Any("optionalData", optionalData))
			return
		}
		// 解码 base64 到 []byte (即 []uint8)
		data, err := base64.StdEncoding.DecodeString(bufferstr)
		if err != nil {
			fmt.Println("Error decoding base64:", err)
			return
		}
		// 将buffer数据保存到filePath文件路径
		err = saveBufferToFile(data, filePath)
		if err != nil {
			runtime.LogPrint(a.ctx, "保存文件失败")
			a.logger.Error("保存文件失败", zap.Error(err), zap.String("filePath", filePath))
		} else {
			runtime.LogPrint(a.ctx, "文件保存成功")
			a.logger.Info("文件保存成功", zap.String("filePath", filePath))
			//检测是否写入XMP版权信息
			if optionalData[2].(bool) {
				parts := strings.Split(filePath, "_")
				// 取最后一个元素
				var last string
				if len(parts) > 0 {
					last = parts[len(parts)-1]
				}
				//等待psd文件生成完毕
				// 移除 .psd 后缀
				hexcode := strings.TrimSuffix(last, ".psd")
				err = a.waitForFile(filePath, hexcode)
				if err != nil {
					a.logger.Error("等待psd文件生成完毕失败", zap.Error(err))
				}

			}
		}
	})

}

func (a *App) waitForFile(filePath string, last string) error {
	for {
		_, err := os.Stat(filePath)
		if err == nil {
			// 文件存在，跳出循环
			runtime.LogPrint(a.ctx, "执行AddPSDMetadata")
			err = a.AddPSDMetadata(filePath, "", last)
			if err != nil {
				runtime.LogPrint(a.ctx, fmt.Sprintf("执行了AddPSDMetadata：%s", err.Error()))
				a.logger.Error("执行AddPSDMetadata失败", zap.Error(err))
			}
			return nil
		} else if os.IsNotExist(err) {
			// 文件不存在，等待一段时间后重试
			time.Sleep(1000 * time.Millisecond) // 等待1000毫秒
			continue
		} else {
			// 其他错误，返回错误信息
			return err
		}
	}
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
