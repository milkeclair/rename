package fileops

import (
	"errors"
	"os"
	"syscall"
	"time"

	"golang.org/x/sys/windows"
)

func CreationTime(info os.FileInfo) time.Time {
	attributes, ok := info.Sys().(*syscall.Win32FileAttributeData)
	if !ok {
		return time.Time{}
	}

	return time.Unix(0, attributes.CreationTime.Nanoseconds())
}

func RenameNoReplace(source, destination string) error {
	from, err := windows.UTF16PtrFromString(source)
	if err != nil {
		return err
	}

	to, err := windows.UTF16PtrFromString(destination)
	if err != nil {
		return err
	}

	return windows.MoveFileEx(from, to, windows.MOVEFILE_WRITE_THROUGH)
}

func IsCrossDevice(err error) bool {
	return errors.Is(err, windows.ERROR_NOT_SAME_DEVICE)
}

func OpenForCopy(path string) (*os.File, error) {
	name, err := windows.UTF16PtrFromString(path)
	if err != nil {
		return nil, err
	}

	handle, err := windows.CreateFile(
		name,
		windows.GENERIC_READ,
		windows.FILE_SHARE_READ,
		nil,
		windows.OPEN_EXISTING,
		windows.FILE_FLAG_SEQUENTIAL_SCAN,
		0,
	)
	if err != nil {
		return nil, err
	}

	return os.NewFile(uintptr(handle), path), nil
}

func PreserveTimes(file *os.File, info os.FileInfo) error {
	attributes, ok := info.Sys().(*syscall.Win32FileAttributeData)
	if !ok {
		return errors.New("ファイル属性を取得できません")
	}

	created := windows.Filetime{
		LowDateTime:  attributes.CreationTime.LowDateTime,
		HighDateTime: attributes.CreationTime.HighDateTime,
	}
	accessed := windows.Filetime{
		LowDateTime:  attributes.LastAccessTime.LowDateTime,
		HighDateTime: attributes.LastAccessTime.HighDateTime,
	}
	modified := windows.Filetime{
		LowDateTime:  attributes.LastWriteTime.LowDateTime,
		HighDateTime: attributes.LastWriteTime.HighDateTime,
	}

	return windows.SetFileTime(windows.Handle(file.Fd()), &created, &accessed, &modified)
}
