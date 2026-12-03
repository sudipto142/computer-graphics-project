AquaWorld3D - Enhanced Code::Blocks Project
============================================

Requirements
------------
- Windows 10/11
- Code::Blocks with MinGW/GCC compiler
- Windows OpenGL support

Open and run
------------
1. Extract the complete ZIP folder.
2. Open AquaWorld3D.cbp in Code::Blocks.
3. Select GNU GCC Compiler if asked.
4. Press F9 (Build and Run).

Controls
--------
W = Move the player fish up
A = Move the player fish left
D = Move the player fish right
X = Move the player fish down
Mouse drag = Select and move a fish
SPACE = Pause / resume animation
N = Toggle day / night mode
E = Trigger Echo Pulse (also plays a system sound)
ESC = Exit

Features
--------
- Animated underwater background, light beams, seabed, coral and seaweed
- Multiple colorful fish with different sizes and swimming directions
- Keyboard-controlled player fish and mouse dragging
- Floating bubbles and animated jellyfish
- Decorative moving submarine and diver
- Collectible pearls with score shown in the window title
- Day/night mode, Echo Pulse visual effect and simple Windows system sound cues

Technical notes
---------------
This is a 2D-projected OpenGL scene using orthographic projection, not a full
3D simulation. It uses the Win32 API and OpenGL immediate-mode drawing.
No external FreeGLUT dependency is required.

Linker libraries:
opengl32, gdi32, user32

If the compiler reports missing Windows/OpenGL headers or libraries, check that
the Code::Blocks MinGW installation is complete and that the project linker
libraries listed above are present.

The source has been prepared for MinGW GCC but has not been compiled or
runtime-tested on your specific PC. Please press F9 and share the full Build
log if any error appears.
