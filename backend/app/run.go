package app

import (
	"io/fs"

	"github.com/wailsapp/wails/v3/pkg/application"
)

const (
	windowWidth     = 1100
	windowHeight    = 800
	windowMinWidth  = 800
	windowMinHeight = 650
	backgroundRed   = 246
	backgroundGreen = 248
	backgroundBlue  = 251
	backgroundAlpha = 255
)

func Run(assets fs.FS, host Host) {
	app := NewApp(host)

	err := host.Run(Launch{Options: application.Options{
		Name:       "rename",
		Services:   []application.Service{application.NewService(app)},
		Assets:     application.AssetOptions{Handler: application.AssetFileServerFS(assets)},
		ShouldQuit: func() bool { return !app.beforeClose() },
	}, Window: application.WebviewWindowOptions{
		Title:            "rename",
		Width:            windowWidth,
		Height:           windowHeight,
		MinWidth:         windowMinWidth,
		MinHeight:        windowMinHeight,
		BackgroundColour: application.RGBA{Red: backgroundRed, Green: backgroundGreen, Blue: backgroundBlue, Alpha: backgroundAlpha},
		EnableFileDrop:   true,
		Windows:          application.WindowsWindow{DisableIcon: true},
	}, BeforeClose: app.beforeClose})
	if err != nil {
		host.Fatal(err)
	}
}
