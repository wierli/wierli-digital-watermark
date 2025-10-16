package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"image/color"
	"image/png"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/oov/psd"
	"github.com/skip2/go-qrcode"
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

// processLayer 处理PSD文件中的单个图层
// filename: 输出文件名(不含扩展名)
// layerName: 图层名称(带路径)
// l: 图层对象
// 返回处理过程中发生的错误
func processLayer(filename string, layerName string, l *psd.Layer) error {
	// 递归处理子图层
	if len(l.Layer) > 0 {
		for i, ll := range l.Layer {
			if err := processLayer(
				fmt.Sprintf("%s_%03d", filename, i),
				fmt.Sprintf("%s/%s", layerName, ll.Name), &ll); err != nil {
				return err
			}
		}
		return nil // 有子图层时不处理当前图层
	}

	// 跳过没有图像数据的图层
	if !l.HasImage() {
		return nil
	}

	// 创建输出文件夹（使用当天日期作为文件夹名称，避免每次都创建新文件夹）
	timestamp := time.Now().Format("20060102")
	folderPath := fmt.Sprintf("解包图片\\解包图片_%s", timestamp)
	if err := os.MkdirAll(folderPath, 0755); err != nil {
		return fmt.Errorf("创建文件夹失败: %w", err)
	}

	// 构建完整的输出文件路径
	filePath := fmt.Sprintf("%s/%s.png", folderPath, filename)
	fmt.Printf("%s -> %s\n", layerName, filePath)

	// 创建输出文件
	out, err := os.Create(filePath)
	if err != nil {
		return fmt.Errorf("创建文件失败: %w", err)
	}
	defer out.Close()

	// 编码并保存PNG图像
	if err := png.Encode(out, l.Picker); err != nil {
		return fmt.Errorf("保存图像失败: %w", err)
	}

	return nil
}

// OpenFileDialog 打开文件选择对话框，返回选择的PSD文件路径
func (a *App) OpenFileDialog() string {
	options := runtime.OpenDialogOptions{
		Title:            "选择PSD文件",
		Filters:          []runtime.FileFilter{{Pattern: "*.psd", DisplayName: "PSD文件"}},
		DefaultDirectory: "",
	}

	file, err := runtime.OpenFileDialog(a.ctx, options)
	if err != nil {
		fmt.Printf("打开文件对话框失败: %v\n", err)
		return ""
	}

	fmt.Printf("通过对话框选择的文件路径: '%s'\n", file)
	return file
}

// Extractlayer 提取PSD文件中的图层
// psdFilePath: PSD文件路径，如果为空则使用默认的input.psd
func (a *App) Extractlayer(psdFilePath string) string {
	// 添加调试日志
	fmt.Printf("接收到的PSD文件路径参数: '%s'\n", psdFilePath)

	// 如果未提供文件路径或路径为空，则使用默认路径
	inputPSD := psdFilePath
	if inputPSD == "" {
		inputPSD = "input.psd"
	}
	fmt.Printf("实际使用的PSD文件路径: '%s'\n", inputPSD)
	//outputPSD := "output.psd"
	//layerImages := []string{"wierli-ditigal-watermark/打标结果/qrcode_20251014_180032/X牌模板_123456_961ba3b88e1c7b94.png"}
	file, err := os.Open(inputPSD)
	if err != nil {
		panic(err)
	}
	defer file.Close()

	img, _, err := psd.Decode(file, &psd.DecodeOptions{SkipMergedImage: false})
	if err != nil {
		panic(err)
	}
	for i, layer := range img.Layer {
		if err = processLayer(fmt.Sprintf("%03d", i), layer.Name, &layer); err != nil {
			panic(err)
		}
	}
	fmt.Println("解包全部图层文件")
	return "ok"
}

// QRCodeGenerate 创建包含name、authorQQ与companyQQ每个子元素的文本数组
func (a *App) QRCodeGenerate(name string, authorQQ string, companyQQ string) string {
	// 创建结果数组
	resultSlice := []string{}

	// 分割QQ号列表（每行一个QQ号）
	qqLines := strings.Split(companyQQ, "\n")
	//检测空数据
	if name == "" {
		return "模板名称不能为空"
	}
	// 检测打标老师QQ列表不能为空
	if authorQQ == "" {
		return "打标老师QQ不能为空"
	}
	// 检测打标老师QQ是否为纯数字
	match, _ := regexp.MatchString(`^\d+$`, authorQQ)
	if !match {
		return "打标老师QQ必须为纯数字"
	}
	// 检测商用老师QQ列表不能为空
	if companyQQ == "" {
		return "商用老师QQ列表不能为空"
	}
	// 为每个QQ号创建一个文本元素
	for _, qq := range qqLines {
		// 去除首尾空白字符
		qq = strings.TrimSpace(qq)
		// 校验是否为纯数字
		// 预编译正则表达式，提高性能
		var qqRegex = regexp.MustCompile(`^\d+$`)
		match := qqRegex.MatchString(qq)
		if !match {
			return fmt.Sprintf("接龙列表中的“ %s ”不是纯数字，请修正后打标。",
				qq)
		}
		// 跳过空行
		if qq == "" {
			continue
		}
		// 生成随机HEX字符串作为防伪码
		randBytes := make([]byte, 8) // 8字节 = 16位HEX
		rand.Read(randBytes)
		securityCode := hex.EncodeToString(randBytes)
		// 格式化文本，包含name、authorQQ和当前QQ号，并按照需求添加下划线和防伪码
		text := fmt.Sprintf("模板名称: %s_%s_%s|打标老师QQ: %s|商用老师QQ: %s|防伪码: %s",
			name, qq, securityCode, authorQQ, qq, securityCode)
		resultSlice = append(resultSlice, text)
	}

	// 将结果数组转换为字符串格式返回
	result := ""
	fmt.Println("=== 数组结果输出 ===")
	for i, text := range resultSlice {
		if i > 0 {
			result += "\n"
		}
		result += text
		// 在控制台输出每个数组元素
		fmt.Printf("打标序号 %d: %s\n", i+1, text)
	}
	fmt.Println("===================")

	// 生成二维码图片并保存
	// 1. 创建以当前日期时间命名的文件夹
	timestamp := time.Now().Format("20060102_150405")
	folderPath := "打标结果\\qrcode_" + timestamp
	if err := os.MkdirAll(folderPath, 0755); err != nil {
		return fmt.Sprintf("创建文件夹失败: %v\n", err)
	} else {
		fmt.Printf("已创建文件夹: %s\n", folderPath)

		// 2. 为每个数组元素生成二维码图片
		for i, text := range resultSlice {
			// 解析文本元素，提取模板名称、商用老师QQ和防伪码
			var templateName, commercialQQ, securityCode string = name, "", ""

			// 检查是否包含商用老师QQ
			if strings.Contains(text, "商用老师QQ:") {
				parts := strings.Split(text, "|")
				for _, part := range parts {
					part = strings.TrimSpace(part)
					if strings.HasPrefix(part, "模板名称:") {
						// 提取模板名称部分
						templateInfo := strings.TrimPrefix(part, "模板名称:")
						templateInfo = strings.TrimSpace(templateInfo)
						// 提取模板名称的主要部分（去掉_后面的部分）
						if underscoreIndex := strings.Index(templateInfo, "_"); underscoreIndex > 0 {
							templateName = templateInfo[:underscoreIndex]
						}
					} else if strings.HasPrefix(part, "商用老师QQ:") {
						commercialQQ = strings.TrimPrefix(part, "商用老师QQ:")
						commercialQQ = strings.TrimSpace(commercialQQ)
					} else if strings.HasPrefix(part, "防伪码:") {
						securityCode = strings.TrimPrefix(part, "防伪码:")
						securityCode = strings.TrimSpace(securityCode)
					}
				}
			}

			// 如果没有商用老师QQ，使用打标老师QQ
			if commercialQQ == "" && strings.Contains(text, "打标老师QQ:") {
				parts := strings.Split(text, "|")
				for _, part := range parts {
					part = strings.TrimSpace(part)
					if strings.HasPrefix(part, "打标老师QQ:") {
						commercialQQ = strings.TrimPrefix(part, "打标老师QQ:")
						commercialQQ = strings.TrimSpace(commercialQQ)
						break
					}
				}
			}

			// 生成文件名：模板名称_商用老师QQ_防伪码.png
			fileName := fmt.Sprintf("%s_%s_%s.png", templateName, commercialQQ, securityCode)
			// 去除文件名中的非法字符
			fileName = strings.ReplaceAll(fileName, "|", "_")
			fileName = strings.ReplaceAll(fileName, ":", "_")
			fileName = strings.ReplaceAll(fileName, " ", "")  // 去除空格
			fileName = strings.ReplaceAll(fileName, "_", "_") // 确保只有下划线作为分隔符
			fullPath := fmt.Sprintf("%s/%s", folderPath, fileName)

			// 生成二维码
			qr, err := qrcode.New(text, qrcode.Medium)
			if err != nil {
				return fmt.Sprintf("生成二维码失败 (打标序号 %d): %v\n", i+1, err)
			}
			// 设置二维码颜色为橙色
			qr.ForegroundColor = color.RGBA{R: 255, G: 165, B: 0, A: 255} // 橙色
			// 保存二维码到文件
			if err := qr.WriteFile(256, fullPath); err != nil {
				return fmt.Sprintf("保存二维码失败 (打标序号 %d): %v\n", i+1, err)
			} else {
				fmt.Printf("已生成二维码: %s\n", fullPath)
			}
		}
	}

	// 将结果保存为txt文本文件
	txtFileName := fmt.Sprintf("打标结果_qrcode_%s.txt", timestamp)
	txtFilePath := fmt.Sprintf("%s/%s", folderPath, txtFileName)
	if err := os.WriteFile(txtFilePath, []byte(result), 0644); err != nil {
		return fmt.Sprintf("保存结果文本文件失败: %v\n", err)
	} else {
		fmt.Printf("已保存结果文本文件: %s\n", txtFilePath)
	}
	// 将结果保存为txt文本文件
	companyQQtxtFileName := fmt.Sprintf("接龙QQ列表_%s.txt", timestamp)
	companyQQtxtFilePath := fmt.Sprintf("%s/%s", folderPath, companyQQtxtFileName)
	if err := os.WriteFile(companyQQtxtFilePath, []byte(companyQQ), 0644); err != nil {
		return fmt.Sprintf("保存接龙QQ列表文件失败: %v\n", err)
	} else {
		fmt.Printf("已保存接龙QQ列表文件: %s\n", companyQQtxtFilePath)
	}

	return "打标完成"
}
