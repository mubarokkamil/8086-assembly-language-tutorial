# 8086 Assembly Language Tutorial

A complete, beginner-friendly learning website for **Intel 8086 assembly language programming with EMU8086**, presented in a clean W3Schools-style layout.

The content is built from semester hand notes, EMU8086 lab code and previous exam papers for **EEE 0714 3233 – Microprocessor and Embedded System** (Department of EEE, Shahjalal University of Science and Technology). Every lesson pairs clear theory with diagrams, working code and a flowchart, so readers can see the logic of a program before reading its instructions.


**Live website:** https://mubarokkamil.github.io/8086-assembly-language-tutorial/

**Complete hand note (PDF):** [8086 Assembly Language – Hand Note](notes/8086%20Assembly%20Language%20-%20Hand%20Note%20%28Digital%29.pdf): the full 149-page semester hand note, digitized in notebook style.

---

## Highlights

| | |
|---|---|
| **30 pages** | 24 lessons, 5 solved past-question pages and a one-page cheat sheet |
| **74 worked programs** | Complete, commented EMU8086 code, each with a flowchart beside it |
| **54 solved past questions** | Final exams 2017–2024, term tests and tutorials, grouped by topic |
| **10 interactive demos** | Flags, stack, shift/rotate, LOOP, MOVSB, ASCII, number conversion, DIV/IDIV, memory reads, CALL/RET |
| **Diagrams** | Registers, FLAGS, little-endian memory, the stack, physical addressing, every shift and rotate, string instructions |
| **Fully static** | Plain HTML, CSS and JavaScript; no build step, no server, works offline |

## Curriculum

**Getting Started**
Introduction to assembly · Program structure and memory models

**Basics**
Number systems · Names and numbers · Variables and data types · Memory access · Registers and flags · Addressing modes

**Input and Output**
INT 21H services · Displaying strings and case conversion

**Instructions**
MOV, XCHG and LEA · Arithmetic and flags · MUL, DIV and expression problems · Stack and I/O ports

**Program Control**
Signed and unsigned jumps · if-else, while and compound conditions · LOOP and JCXZ

**Advanced Instructions**
Procedures (CALL/RET) · Logic instructions and TEST · Shift and rotate · String instructions · String programs

**Complete Programs**
Greatest of three · Absolute value · Multi-digit printing · Fibonacci · Factorial · Calculator

**Past Questions (Solved)**
Basics and MOV · Arithmetic · Decisions and loops · Procedures and logic · Strings and arrays

**Reference**
Cheat sheet of every instruction, INT 21H service and jump

## Features

- **Learn by seeing.** Each program shows code and flowchart side by side, with sample output.
- **Try it yourself.** Interactive demos let readers change values and watch registers, flags, memory and the stack respond.
- **Exam-focused.** Exam tips mark frequently asked topics, and every past question has a hidden answer for self-testing.
- **Common mistakes explained.** "Watch out" notes highlight typical errors and show the correct version.
- **Comfortable reading.** Sidebar topic search, previous/next navigation, one-click code copy, syntax highlighting, light and dark themes, mobile-friendly and print-friendly layout.




## Running the Programs

All code targets **EMU8086** and uses the `.MODEL SMALL` skeleton with DOS `INT 21H` services. Copy any program with the **Copy** button, paste it into EMU8086 and choose **Emulate** to run or single-step it.

## Acknowledgements

Course material is based on lectures, hand notes and assignments from **EEE 0714 3233 – Microprocessor and Embedded System**, SUST. Previous-year questions are reproduced for study purposes.
