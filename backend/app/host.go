package app

import (
	"log"

	"github.com/milkeclair/rename/backend/internal/renamer"
	"github.com/wailsapp/wails/v3/pkg/application"
	"github.com/wailsapp/wails/v3/pkg/events"
)

type Launch struct {
	Options     application.Options
	Window      application.WebviewWindowOptions
	BeforeClose func() bool
}

type Host struct {
	Run                 func(Launch) error
	OpenDirectoryDialog func(application.OpenFileDialogOptions) (string, error)
	EventsEmit          func(string, renamer.Progress)
	Fatal               func(...any)
}

func NativeHost() Host {
	var native *application.App

	return Host{
		Run: func(launch Launch) error {
			native = application.New(launch.Options)
			window := native.Window.NewWithOptions(launch.Window)
			window.RegisterHook(events.Common.WindowClosing, func(event *application.WindowEvent) {
				if launch.BeforeClose() {
					event.Cancel()
				}
			})
			window.OnWindowEvent(events.Common.WindowFilesDropped, func(event *application.WindowEvent) {
				native.Event.Emit("rename:files-dropped", event.Context().DroppedFiles())
			})

			return native.Run()
		},
		OpenDirectoryDialog: func(options application.OpenFileDialogOptions) (string, error) {
			return native.Dialog.OpenFileWithOptions(&options).PromptForSingleSelection()
		},
		EventsEmit: func(name string, progress renamer.Progress) { native.Event.Emit(name, progress) },
		Fatal:      log.Fatal,
	}
}
