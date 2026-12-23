package manifest

import (
	"bytes"
	"encoding/xml"
	"os"
	"text/template"

	"github.com/milkeclair/rename/build/resources/product"
)

func Load(path string, project product.Info) ([]byte, error) {
	contents, err := os.ReadFile(path)
	if err != nil {
		return nil, err
	}

	source, err := template.New("manifest").Parse(string(contents))
	if err != nil {
		return nil, err
	}

	var output bytes.Buffer
	if err := source.Execute(&output, project); err != nil {
		return nil, err
	}

	var document struct{}
	if err := xml.Unmarshal(output.Bytes(), &document); err != nil {
		return nil, err
	}

	return output.Bytes(), nil
}
