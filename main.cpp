// AquaWorld3D - Interactive Underwater Explorer
// C++ + OpenGL + Windows API | Code::Blocks single-file project
// This version uses 2D-projected OpenGL graphics (orthographic projection).
// Build libraries: opengl32, gdi32, user32

#include <windows.h>
#include <GL/gl.h>
#include <cmath>
#include <cstdlib>

#pragma comment(lib, "opengl32.lib")
#pragma comment(lib, "gdi32.lib")
#pragma comment(lib, "user32.lib")

const int VIEW_W = 1000;
const int VIEW_H = 650;
const float PI = 3.1415926535f;

struct Fish {
    float x, y, speed, scale;
    float r, g, b;
    bool selected;
};

struct Bubble {
    float x, y, speed, radius;
};

Fish fishes[] = {
    {110, 150,  82, 1.00f, 0.20f, 0.85f, 0.95f, false},
    {340, 280,  58, 0.78f, 1.00f, 0.70f, 0.25f, false},
    {680, 190, -68, 0.90f, 0.25f, 0.95f, 0.72f, false},
    {820, 390, -48, 0.72f, 0.95f, 0.45f, 0.55f, false},
    {500, 470,  52, 0.65f, 0.45f, 0.75f, 1.00f, false},
    {180, 360,  72, 0.82f, 0.95f, 0.35f, 0.25f, false},
    {760, 300, -60, 0.88f, 0.70f, 0.45f, 1.00f, false}
};
const int FISH_COUNT = sizeof(fishes) / sizeof(fishes[0]);

Bubble bubbles[] = {
    {100, 80, 32, 5}, {230, 230, 25, 4}, {420, 110, 38, 6},
    {610, 300, 28, 4}, {790, 100, 34, 5}, {920, 260, 22, 3}
};
const int BUBBLE_COUNT = sizeof(bubbles) / sizeof(bubbles[0]);

struct Pearl {
    float x, y;
    bool collected;
};
Pearl pearls[] = {
    {170, 63, false}, {330, 68, false}, {535, 62, false},
    {710, 66, false}, {875, 64, false}
};
const int PEARL_COUNT = sizeof(pearls) / sizeof(pearls[0]);

HDC g_hdc = NULL;
HGLRC g_glrc = NULL;
HWND g_hwnd = NULL;
bool g_running = true;
bool g_paused = false;
bool g_night = false;
bool g_dragging = false;
int g_dragFish = -1;
bool g_keyW = false, g_keyA = false, g_keyD = false, g_keyX = false;
int g_score = 0;
const int PLAYER_FISH = 0;
float g_pulseTime = 0.0f;
float g_lastMouseX = 0.0f, g_lastMouseY = 0.0f;
DWORD g_lastTick = 0;

float clamp01(float v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

void setColor(float r, float g, float b, float a = 1.0f) {
    glColor4f(r, g, b, a);
}

void drawEllipse(float cx, float cy, float rx, float ry, int segments = 32) {
    glBegin(GL_TRIANGLE_FAN);
    glVertex2f(cx, cy);
    for (int i = 0; i <= segments; ++i) {
        float a = 2.0f * PI * i / segments;
        glVertex2f(cx + std::cos(a) * rx, cy + std::sin(a) * ry);
    }
    glEnd();
}

void drawCircleOutline(float cx, float cy, float radius, float alpha) {
    setColor(0.35f, 0.92f, 1.0f, alpha);
    glLineWidth(3.0f);
    glBegin(GL_LINE_LOOP);
    for (int i = 0; i < 80; ++i) {
        float a = 2.0f * PI * i / 80.0f;
        glVertex2f(cx + std::cos(a) * radius, cy + std::sin(a) * radius);
    }
    glEnd();
}

void drawFish(const Fish& f, float time) {
    float bob = std::sin(time * 2.0f + f.x * 0.01f) * 5.0f;
    float dir = (f.speed >= 0) ? 1.0f : -1.0f;
    float cx = f.x, cy = f.y + bob;
    float s = f.scale;

    // Tail
    setColor(f.r * 0.82f, f.g * 0.82f, f.b * 0.82f);
    glBegin(GL_TRIANGLES);
    if (dir > 0) {
        glVertex2f(cx - 25*s, cy);
        glVertex2f(cx - 48*s, cy + 15*s);
        glVertex2f(cx - 48*s, cy - 15*s);
    } else {
        glVertex2f(cx + 25*s, cy);
        glVertex2f(cx + 48*s, cy + 15*s);
        glVertex2f(cx + 48*s, cy - 15*s);
    }
    glEnd();

    // Body and fin
    setColor(f.r, f.g, f.b);
    drawEllipse(cx, cy, 31*s, 17*s, 36);
    setColor(0.75f, 0.95f, 1.0f, 0.75f);
    glBegin(GL_TRIANGLES);
    glVertex2f(cx, cy + 8*s);
    glVertex2f(cx - 8*s, cy + 23*s);
    glVertex2f(cx + 10*s, cy + 12*s);
    glEnd();

    // Eye is on the direction-facing side
    setColor(0.02f, 0.12f, 0.20f);
    drawEllipse(cx + dir * 19*s, cy + 5*s, 2.6f*s, 2.6f*s, 16);

    if (f.selected) {
        setColor(0.9f, 1.0f, 0.55f, 0.9f);
        glLineWidth(2.0f);
        glBegin(GL_LINE_LOOP);
        for (int i = 0; i < 48; ++i) {
            float a = 2.0f * PI * i / 48.0f;
            glVertex2f(cx + std::cos(a) * 42*s, cy + std::sin(a) * 27*s);
        }
        glEnd();
    }
}

void drawCoral(float x, float y, float scale, float r, float g, float b) {
    setColor(r, g, b);
    glLineWidth(7.0f * scale);
    glBegin(GL_LINE_STRIP);
    glVertex2f(x, y);
    glVertex2f(x + 4*scale, y + 35*scale);
    glVertex2f(x - 14*scale, y + 58*scale);
    glEnd();
    glBegin(GL_LINE_STRIP);
    glVertex2f(x + 4*scale, y + 35*scale);
    glVertex2f(x + 24*scale, y + 64*scale);
    glEnd();
    glBegin(GL_LINE_STRIP);
    glVertex2f(x + 4*scale, y + 35*scale);
    glVertex2f(x + 34*scale, y + 45*scale);
    glEnd();
}

void drawJellyfish(float x, float y, float time) {
    float bob = std::sin(time * 1.5f + x) * 8.0f;
    setColor(0.65f, 0.50f, 1.0f, 0.78f);
    drawEllipse(x, y + bob, 27, 19, 36);
    setColor(0.82f, 0.72f, 1.0f, 0.75f);
    glLineWidth(2.0f);
    glBegin(GL_LINES);
    for (int i = -2; i <= 2; ++i) {
        glVertex2f(x + i*9, y + bob - 10);
        glVertex2f(x + i*10 + std::sin(time*2+i)*4, y + bob - 34);
    }
    glEnd();
}


void drawSeaweed(float x, float y, float height, float phase) {
    glLineWidth(4.0f);
    setColor(0.10f, 0.58f, 0.36f, 0.95f);
    glBegin(GL_LINE_STRIP);
    for (int i = 0; i <= 12; ++i) {
        float t = i / 12.0f;
        glVertex2f(x + std::sin(phase + t * 3.2f) * 13.0f * t,
                   y + height * t);
    }
    glEnd();
    setColor(0.20f, 0.78f, 0.48f, 0.75f);
    glBegin(GL_LINE_STRIP);
    for (int i = 0; i <= 12; ++i) {
        float t = i / 12.0f;
        glVertex2f(x + 12 + std::sin(phase + 1.0f + t * 3.0f) * 10.0f * t,
                   y + height * t);
    }
    glEnd();
}

void drawSubmarine(float x, float y, float time) {
    setColor(0.95f, 0.68f, 0.12f);
    drawEllipse(x, y, 58, 22, 40);
    setColor(1.0f, 0.84f, 0.28f);
    drawEllipse(x + 5, y + 4, 42, 14, 32);
    setColor(0.12f, 0.55f, 0.72f);
    drawEllipse(x - 18, y + 7, 9, 9, 24);
    drawEllipse(x + 5, y + 7, 9, 9, 24);
    drawEllipse(x + 28, y + 7, 9, 9, 24);
    setColor(0.75f, 0.88f, 0.95f);
    glLineWidth(4.0f);
    glBegin(GL_LINES);
    glVertex2f(x - 4, y + 20); glVertex2f(x - 4, y + 34);
    glVertex2f(x - 17, y + 34); glVertex2f(x + 9, y + 34);
    glEnd();
    setColor(0.85f, 0.92f, 0.95f);
    glPushMatrix();
    glTranslatef(x + 60, y, 0);
    glRotatef(time * 220.0f, 0, 0, 1);
    glBegin(GL_TRIANGLES);
    glVertex2f(0, 0); glVertex2f(13, 7); glVertex2f(13, -7);
    glEnd();
    glPopMatrix();
}

void drawDiver(float x, float y, float time) {
    float kick = std::sin(time * 5.0f) * 5.0f;
    setColor(0.95f, 0.72f, 0.42f);
    drawCircleOutline(x + 17, y + 8, 9, 0.9f);
    drawEllipse(x + 17, y + 8, 7, 7, 20);
    setColor(0.95f, 0.30f, 0.16f);
    glBegin(GL_QUADS);
    glVertex2f(x - 2, y - 10); glVertex2f(x + 13, y - 10);
    glVertex2f(x + 10, y + 5); glVertex2f(x + 1, y + 5);
    glEnd();
    setColor(0.08f, 0.18f, 0.28f);
    glLineWidth(5.0f);
    glBegin(GL_LINES);
    glVertex2f(x + 1, y - 7); glVertex2f(x - 13, y - 19 + kick);
    glVertex2f(x + 9, y - 7); glVertex2f(x + 22, y - 19 - kick);
    glVertex2f(x + 2, y + 1); glVertex2f(x - 9, y - 3);
    glEnd();
    setColor(0.95f, 0.72f, 0.42f);
    drawEllipse(x - 13, y - 19 + kick, 8, 3, 16);
    drawEllipse(x + 22, y - 19 - kick, 8, 3, 16);
}

void drawPearls() {
    for (int i = 0; i < PEARL_COUNT; ++i) {
        if (pearls[i].collected) continue;
        setColor(0.98f, 0.96f, 0.82f);
        drawEllipse(pearls[i].x, pearls[i].y, 7, 7, 24);
        setColor(1.0f, 1.0f, 1.0f, 0.75f);
        drawEllipse(pearls[i].x - 2, pearls[i].y + 3, 2, 2, 12);
    }
}

void drawBackground() {
    if (g_night) glClearColor(0.015f, 0.045f, 0.12f, 1.0f);
    else         glClearColor(0.015f, 0.22f, 0.34f, 1.0f);
    glClear(GL_COLOR_BUFFER_BIT);

    // Soft light beams
    glEnable(GL_BLEND);
    glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
    setColor(0.20f, 0.75f, 0.90f, g_night ? 0.035f : 0.07f);
    glBegin(GL_TRIANGLES);
    glVertex2f(120, 650); glVertex2f(250, 650); glVertex2f(420, 120);
    glVertex2f(390, 650); glVertex2f(500, 650); glVertex2f(650, 100);
    glVertex2f(700, 650); glVertex2f(800, 650); glVertex2f(930, 150);
    glEnd();

    // Seabed
    setColor(0.03f, 0.20f, 0.22f, 1.0f);
    glBegin(GL_QUADS);
    glVertex2f(0, 0); glVertex2f(1000, 0);
    glVertex2f(1000, 48); glVertex2f(0, 48);
    glEnd();

    drawCoral(90, 48, 1.0f, 0.95f, 0.35f, 0.50f);
    drawCoral(900, 48, 1.15f, 0.95f, 0.40f, 0.30f);
    drawCoral(760, 48, 0.8f, 0.35f, 0.85f, 0.65f);
    drawCoral(420, 48, 0.65f, 0.90f, 0.30f, 0.55f);
    float t = GetTickCount() * 0.001f;
    drawSeaweed(210, 48, 95, t);
    drawSeaweed(610, 48, 78, t + 1.2f);
    drawSeaweed(965, 48, 110, t + 2.1f);
    drawSubmarine(145 + std::sin(t * 0.35f) * 28.0f, 565, t);
    drawDiver(825 + std::sin(t * 0.55f) * 18.0f, 215, t);
    drawJellyfish(270, 500, t);
    drawJellyfish(850, 540, t + 2.0f);
}

void updateScene(float dt) {
    if (g_paused) return;

    float time = GetTickCount() * 0.001f;

    // Player fish: W/A/D/X keyboard movement, while other fish swim automatically.
    Fish& player = fishes[PLAYER_FISH];
    if (!g_dragging || g_dragFish != PLAYER_FISH) {
        float dx = (g_keyD ? 1.0f : 0.0f) - (g_keyA ? 1.0f : 0.0f);
        float dy = (g_keyW ? 1.0f : 0.0f) - (g_keyX ? 1.0f : 0.0f);
        float length = std::sqrt(dx * dx + dy * dy);
        if (length > 0.0f) {
            dx /= length; dy /= length;
            const float playerSpeed = 245.0f;
            player.x += dx * playerSpeed * dt;
            player.y += dy * playerSpeed * dt;
            if (dx != 0.0f) player.speed = dx * 90.0f;
            player.selected = true;
        } else {
            player.selected = false;
        }
        if (player.x < 35) player.x = 35;
        if (player.x > VIEW_W - 35) player.x = VIEW_W - 35;
        if (player.y < 70) player.y = 70;
        if (player.y > VIEW_H - 45) player.y = VIEW_H - 45;
    }

    for (int i = 1; i < FISH_COUNT; ++i) {
        Fish& f = fishes[i];
        if (g_dragging && i == g_dragFish) continue;
        f.x += f.speed * dt;
        f.y += std::sin(time * 1.4f + i * 1.7f) * 8.0f * dt;
        if (f.speed >= 0 && f.x > 1050) f.x = -55;
        if (f.speed < 0 && f.x < -55) f.x = 1050;
    }

    // Collect pearls by swimming the controlled fish close to them.
    for (int i = 0; i < PEARL_COUNT; ++i) {
        if (pearls[i].collected) continue;
        float dx = player.x - pearls[i].x;
        float dy = player.y - pearls[i].y;
        if (dx * dx + dy * dy < 30.0f * 30.0f) {
            pearls[i].collected = true;
            ++g_score;
            MessageBeep(MB_OK);
            char title[128];
            wsprintfA(title, "AquaWorld3D - Pearls collected: %d", g_score);
            if (g_hwnd) SetWindowTextA(g_hwnd, title);
        }
    }

    for (int i = 0; i < BUBBLE_COUNT; ++i) {
        bubbles[i].y += bubbles[i].speed * dt;
        if (bubbles[i].y > 670) {
            bubbles[i].y = -10;
            bubbles[i].x = 40 + (float)(rand() % 920);
        }
    }

    g_pulseTime += dt;
}

void renderScene() {
    drawBackground();
    float time = GetTickCount() * 0.001f;

    // Bubbles
    glEnable(GL_BLEND);
    glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
    for (int i = 0; i < BUBBLE_COUNT; ++i) {
        setColor(0.55f, 0.90f, 1.0f, 0.55f);
        glLineWidth(2.0f);
        glBegin(GL_LINE_LOOP);
        for (int j = 0; j < 24; ++j) {
            float a = 2.0f * PI * j / 24.0f;
            glVertex2f(bubbles[i].x + std::cos(a)*bubbles[i].radius,
                       bubbles[i].y + std::sin(a)*bubbles[i].radius);
        }
        glEnd();
    }

    drawPearls();
    for (int i = 0; i < FISH_COUNT; ++i) drawFish(fishes[i], time);

    // Echo Pulse: expanding ring that fades away
    if (g_pulseTime < 2.7f) {
        float radius = g_pulseTime * 190.0f;
        float alpha = 1.0f - g_pulseTime / 2.7f;
        drawCircleOutline(500, 325, radius, alpha);
    }

    glDisable(GL_BLEND);
}

void setProjection(int width, int height) {
    if (height == 0) height = 1;
    glViewport(0, 0, width, height);
    glMatrixMode(GL_PROJECTION);
    glLoadIdentity();
    glOrtho(0, VIEW_W, 0, VIEW_H, -1, 1);
    glMatrixMode(GL_MODELVIEW);
    glLoadIdentity();
}

int screenToWorldX(int sx, int clientWidth) {
    return (int)((float)sx * VIEW_W / (clientWidth ? clientWidth : 1));
}
int screenToWorldY(int sy, int clientHeight) {
    return VIEW_H - (int)((float)sy * VIEW_H / (clientHeight ? clientHeight : 1));
}

LRESULT CALLBACK WindowProc(HWND hwnd, UINT msg, WPARAM wParam, LPARAM lParam) {
    switch (msg) {
    case WM_SIZE:
        if (g_hdc) setProjection(LOWORD(lParam), HIWORD(lParam));
        return 0;

    case WM_LBUTTONDOWN: {
        RECT rc; GetClientRect(hwnd, &rc);
        int mx = screenToWorldX(LOWORD(lParam), rc.right);
        int my = screenToWorldY(HIWORD(lParam), rc.bottom);
        g_dragFish = -1;
        for (int i = FISH_COUNT - 1; i >= 0; --i) {
            float dx = mx - fishes[i].x;
            float dy = my - fishes[i].y;
            if (dx*dx + dy*dy < 55.0f*55.0f) {
                g_dragFish = i;
                fishes[i].selected = true;
                g_dragging = true;
                g_lastMouseX = mx - fishes[i].x;
                g_lastMouseY = my - fishes[i].y;
                SetCapture(hwnd);
                break;
            }
        }
        return 0;
    }

    case WM_MOUSEMOVE:
        if (g_dragging && g_dragFish >= 0 && (wParam & MK_LBUTTON)) {
            RECT rc; GetClientRect(hwnd, &rc);
            int mx = screenToWorldX(LOWORD(lParam), rc.right);
            int my = screenToWorldY(HIWORD(lParam), rc.bottom);
            fishes[g_dragFish].x = mx - g_lastMouseX;
            fishes[g_dragFish].y = my - g_lastMouseY;
        }
        return 0;

    case WM_LBUTTONUP:
        g_dragging = false;
        g_dragFish = -1;
        for (int i = 0; i < FISH_COUNT; ++i) fishes[i].selected = false;
        ReleaseCapture();
        return 0;

    case WM_KEYDOWN:
        if (wParam == 'W') g_keyW = true;
        if (wParam == 'A') g_keyA = true;
        if (wParam == 'D') g_keyD = true;
        if (wParam == 'X') g_keyX = true;
        // Ignore auto-repeat for toggle controls.
        if ((lParam & (1L << 30)) == 0) {
            if (wParam == VK_ESCAPE) { PostQuitMessage(0); return 0; }
            if (wParam == VK_SPACE) { g_paused = !g_paused; return 0; }
            if (wParam == 'N') { g_night = !g_night; return 0; }
            if (wParam == 'E') { g_pulseTime = 0.0f; MessageBeep(MB_ICONASTERISK); return 0; }
        }
        return 0;

    case WM_KEYUP:
        if (wParam == 'W') g_keyW = false;
        if (wParam == 'A') g_keyA = false;
        if (wParam == 'D') g_keyD = false;
        if (wParam == 'X') g_keyX = false;
        return 0;

    case WM_KILLFOCUS:
        g_keyW = g_keyA = g_keyD = g_keyX = false;
        return 0;

    case WM_CLOSE:
        DestroyWindow(hwnd);
        return 0;
    case WM_DESTROY:
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProc(hwnd, msg, wParam, lParam);
}

bool createOpenGLWindow(HINSTANCE instance) {
    WNDCLASSA wc = {};
    wc.style = CS_OWNDC;
    wc.lpfnWndProc = WindowProc;
    wc.hInstance = instance;
    wc.hCursor = LoadCursor(NULL, IDC_ARROW);
    wc.lpszClassName = "AquaWorld3DWindow";
    if (!RegisterClassA(&wc) && GetLastError() != ERROR_CLASS_ALREADY_EXISTS) return false;

    g_hwnd = CreateWindowA("AquaWorld3DWindow", "AquaWorld3D - C++ OpenGL",
        WS_OVERLAPPEDWINDOW | WS_VISIBLE, CW_USEDEFAULT, CW_USEDEFAULT,
        VIEW_W, VIEW_H, NULL, NULL, instance, NULL);
    if (!g_hwnd) return false;

    g_hdc = GetDC(g_hwnd);
    PIXELFORMATDESCRIPTOR pfd = {};
    pfd.nSize = sizeof(pfd);
    pfd.nVersion = 1;
    pfd.dwFlags = PFD_DRAW_TO_WINDOW | PFD_SUPPORT_OPENGL | PFD_DOUBLEBUFFER;
    pfd.iPixelType = PFD_TYPE_RGBA;
    pfd.cColorBits = 32;
    pfd.cDepthBits = 16;
    pfd.iLayerType = PFD_MAIN_PLANE;

    int format = ChoosePixelFormat(g_hdc, &pfd);
    if (!format || !SetPixelFormat(g_hdc, format, &pfd)) return false;

    g_glrc = wglCreateContext(g_hdc);
    if (!g_glrc || !wglMakeCurrent(g_hdc, g_glrc)) return false;

    RECT rc; GetClientRect(g_hwnd, &rc);
    setProjection(rc.right, rc.bottom);
    ShowWindow(g_hwnd, SW_SHOW);
    UpdateWindow(g_hwnd);
    return true;
}

void cleanup() {
    if (g_glrc) {
        wglMakeCurrent(NULL, NULL);
        wglDeleteContext(g_glrc);
        g_glrc = NULL;
    }
    if (g_hdc && g_hwnd) ReleaseDC(g_hwnd, g_hdc);
    g_hdc = NULL;
}

int WINAPI WinMain(HINSTANCE instance, HINSTANCE, LPSTR, int) {
    srand((unsigned int)GetTickCount());
    if (!createOpenGLWindow(instance)) {
        MessageBoxA(NULL,
            "Could not initialize the OpenGL window. Check your Windows OpenGL drivers and build settings.",
            "AquaWorld3D Error", MB_ICONERROR | MB_OK);
        cleanup();
        return 1;
    }

    MSG msg;
    g_lastTick = GetTickCount();
    while (g_running) {
        while (PeekMessage(&msg, NULL, 0, 0, PM_REMOVE)) {
            if (msg.message == WM_QUIT) { g_running = false; break; }
            TranslateMessage(&msg);
            DispatchMessage(&msg);
        }
        if (!g_running) break;

        DWORD now = GetTickCount();
        float dt = (now - g_lastTick) / 1000.0f;
        g_lastTick = now;
        if (dt > 0.05f) dt = 0.05f;

        updateScene(dt);
        glClear(GL_COLOR_BUFFER_BIT);
        glLoadIdentity();
        renderScene();
        SwapBuffers(g_hdc);
        Sleep(1);
    }

    cleanup();
    return 0;
}
