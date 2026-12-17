package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path"
	"runtime"
	"strings"
	"time"
)

//go:embed all:dist
var distFS embed.FS

func main() {
	sub, err := fs.Sub(distFS, "dist")
	if err != nil {
		fatal("تعذر تحميل واجهة ترتيل المضمّنة: %v", err)
	}

	listener, err := listenPreferred()
	if err != nil {
		fatal("تعذر فتح منفذ محلي: %v", err)
	}
	defer listener.Close()

	fileServer := http.FileServer(http.FS(sub))
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		clean := path.Clean("/" + r.URL.Path)
		if clean != "/" {
			name := strings.TrimPrefix(clean, "/")
			if f, err := sub.Open(name); err == nil {
				_ = f.Close()
				fileServer.ServeHTTP(w, r)
				return
			}
			// Client-side routes (no file extension) → index.html
			if path.Ext(name) == "" {
				serveIndex(w, sub)
				return
			}
			http.NotFound(w, r)
			return
		}
		serveIndex(w, sub)
	})

	url := "http://" + listener.Addr().String() + "/"
	fmt.Println("══════════════════════════════════════")
	fmt.Println("  نظام ترتيل الإداري — المرحلة 1")
	fmt.Println("  لا تغلقي هذه النافذة أثناء العمل")
	fmt.Println("  " + url)
	fmt.Println("══════════════════════════════════════")

	go func() {
		time.Sleep(400 * time.Millisecond)
		_ = openBrowser(url)
	}()

	if err := http.Serve(listener, mux); err != nil {
		fatal("توقف الخادم: %v", err)
	}
}

func serveIndex(w http.ResponseWriter, sub fs.FS) {
	data, err := fs.ReadFile(sub, "index.html")
	if err != nil {
		http.Error(w, "index.html missing", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}

func listenPreferred() (net.Listener, error) {
	for _, port := range []string{"5173", "17890", "0"} {
		addr := "127.0.0.1:" + port
		if port == "0" {
			addr = "127.0.0.1:0"
		}
		ln, err := net.Listen("tcp", addr)
		if err == nil {
			return ln, nil
		}
	}
	return nil, fmt.Errorf("no free local port")
}

func openBrowser(url string) error {
	switch runtime.GOOS {
	case "windows":
		return exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	case "darwin":
		return exec.Command("open", url).Start()
	default:
		return exec.Command("xdg-open", url).Start()
	}
}

func fatal(format string, args ...any) {
	fmt.Fprintf(os.Stderr, format+"\n", args...)
	fmt.Println("اضغطي Enter للإغلاق…")
	_, _ = fmt.Scanln()
	os.Exit(1)
}
