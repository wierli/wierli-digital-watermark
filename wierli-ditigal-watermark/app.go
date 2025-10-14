package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"image/color"
	"os"
	"regexp"
	"strings"
	"time"

	"github.com/skip2/go-qrcode"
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

// Greet returns a greeting for the given name
func (a *App) Greet(name string) string {
	return fmt.Sprintf("Hello %s, It's show time!", name)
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
