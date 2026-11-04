"""
Hotel Management System
Authors: Gaurang Jalnapurkar, Jalaj Lohiya, Vedant Jalnapurkar, Virendra Jejurikar
Department of Engineering, Sciences and Humanities (DESH),
Vishwakarma Institute of Technology (VIT), Pune, Maharashtra, India

Tech Stack: Python 3, Tkinter GUI, MySQL Database
Requirements: mysql-connector-python
Database: hotel (with tables: rooms, bookings, checkout)
"""

import tkinter as tk
from tkinter import ttk, messagebox
import mysql.connector
from datetime import datetime
import calendar

# ---------- DATABASE ----------
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="",  
    database="hotel"
)
cursor = db.cursor()

# ---------- THEMES ----------
THEMES = {
    "dark": {
        "bg": "#1f2933",
        "card": "#2d3748",
        "text": "#e5e7eb",
        "accent": "#4c9aff",
        "btn": "#374151",
        "disabled": "#6b7280"
    },
    "light": {
        "bg": "#f3f4f6",
        "card": "#ffffff",
        "text": "#111827",
        "accent": "#2563eb",
        "btn": "#e5e7eb",
        "disabled": "#9ca3af"
    }
}

current_theme = "light"

# ---------- CALENDAR ----------
def open_calendar(target_var):
    cal_win = tk.Toplevel(root)
    cal_win.resizable(False, False)
    cal_win.grab_set()

    state = {"year": datetime.now().year, "month": datetime.now().month}
    today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)

    def draw():
        for w in cal_frame.winfo_children():
            w.destroy()

        t = THEMES[current_theme]
        cal_win.configure(bg=t["card"])
        header.configure(bg=t["card"])
        title.configure(bg=t["card"], fg=t["text"])

        title.config(text=f"{calendar.month_name[state['month']]} {state['year']}")

        for i, d in enumerate(["Mo","Tu","We","Th","Fr","Sa","Su"]):
            tk.Label(cal_frame, text=d, bg=t["card"], fg=t["text"]).grid(row=0, column=i)

        for r, week in enumerate(calendar.monthcalendar(state["year"], state["month"]), 1):
            for c, day in enumerate(week):
                if day == 0:
                    continue

                sel = datetime(state["year"], state["month"], day)
                if sel < today:
                    tk.Label(cal_frame, text=day, fg=t["disabled"],
                             bg=t["card"], width=3).grid(row=r, column=c)
                else:
                    tk.Button(
                        cal_frame, text=day, width=3,
                        bg=t["btn"], fg=t["text"], relief="flat",
                        command=lambda d=day: (
                            target_var.set(f"{state['year']}-{state['month']:02d}-{d:02d}"),
                            cal_win.destroy()
                        )
                    ).grid(row=r, column=c)

    def prev_m():
        state["month"], state["year"] = (12, state["year"]-1) if state["month"] == 1 else (state["month"]-1, state["year"])
        draw()

    def next_m():
        state["month"], state["year"] = (1, state["year"]+1) if state["month"] == 12 else (state["month"]+1, state["year"])
        draw()

    def prev_y():
        state["year"] -= 1
        draw()

    def next_y():
        state["year"] += 1
        draw()

    header = tk.Frame(cal_win)
    header.pack(pady=5)

    tk.Button(header, text="<<", command=prev_y).grid(row=0, column=0)
    tk.Button(header, text="<", command=prev_m).grid(row=0, column=1)

    title = tk.Label(header, font=("Segoe UI", 12, "bold"))
    title.grid(row=0, column=2, padx=10)

    tk.Button(header, text=">", command=next_m).grid(row=0, column=3)
    tk.Button(header, text=">>", command=next_y).grid(row=0, column=4)

    cal_frame = tk.Frame(cal_win)
    cal_frame.pack(padx=10, pady=5)

    draw()

# ---------- HELPERS ----------
def add_entry(frame, text, var, cal=False):
    lbl = tk.Label(frame, text=text)
    lbl.pack(side="left", padx=6)
    labels.append(lbl)

    tk.Entry(frame, textvariable=var, width=12).pack(side="left")
    if cal:
        tk.Button(frame, text="📅", command=lambda: open_calendar(var)).pack(side="left", padx=4)

# ---------- LOGIC ----------
def apply_theme():
    t = THEMES[current_theme]
    root.configure(bg=t["bg"])
    header.configure(bg=t["card"])
    title_lbl.configure(bg=t["card"], fg=t["text"])
    stats_lbl.configure(bg=t["bg"], fg=t["text"])
    toggle_btn.configure(bg=t["accent"], fg="white")

    for f in frames:
        f.configure(bg=t["card"], fg=t["text"])
    for l in labels:
        l.configure(bg=t["card"], fg=t["text"])

def toggle_theme():
    global current_theme
    current_theme = "dark" if current_theme == "light" else "light"
    apply_theme()

def update_stats():
    cursor.execute("SELECT COUNT(*) FROM rooms")
    total = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM rooms WHERE status='Available'")
    avail = cursor.fetchone()[0]
    stats_lbl.config(text=f"Total Rooms: {total} | Available: {avail} | Booked: {total-avail}")

def load_rooms():
    room_table.delete(*room_table.get_children())
    cursor.execute("SELECT * FROM rooms")
    for r in cursor.fetchall():
        tag = "avail" if r[3] == "Available" else "book"
        room_table.insert("", "end", values=r, tags=(tag,))
    update_stats()

def load_bookings():
    booking_table.delete(*booking_table.get_children())
    cursor.execute("SELECT * FROM bookings")
    for b in cursor.fetchall():
        booking_table.insert("", "end", values=b)

def load_checkout():
    checkout_table.delete(*checkout_table.get_children())
    cursor.execute("SELECT * FROM checkout")
    for c in cursor.fetchall():
        checkout_table.insert("", "end", values=c)

def book_room():
    try:
        f = datetime.strptime(from_date.get(), "%Y-%m-%d")
        t = datetime.strptime(to_date.get(), "%Y-%m-%d")
        today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
        if f < today or t <= f:
            raise ValueError
    except:
        messagebox.showerror("Date Error", "Invalid booking dates")
        return

    cursor.execute(
        "SELECT price FROM rooms WHERE room_id=%s AND status='Available'",
        (room_id.get(),)
    )
    r = cursor.fetchone()
    if not r:
        messagebox.showerror("Error", "Room not available")
        return

    total = r[0] * (t - f).days

    cursor.execute(
        "INSERT INTO bookings (room_id, customer_name, from_date, to_date, total) "
        "VALUES (%s,%s,%s,%s,%s)",
        (room_id.get(), cname.get(), from_date.get(), to_date.get(), total)
    )
    cursor.execute("UPDATE rooms SET status='Booked' WHERE room_id=%s", (room_id.get(),))
    db.commit()

    load_rooms()
    load_bookings()

def checkout_room():
    cursor.execute("SELECT * FROM bookings WHERE booking_id=%s", (checkout_id.get(),))
    b = cursor.fetchone()
    if not b:
        messagebox.showerror("Error", "Booking not found")
        return

    cursor.execute(
        "INSERT INTO checkout (booking_id, room_id, customer_name, from_date, to_date, total_amount) "
        "VALUES (%s,%s,%s,%s,%s,%s)",
        (b[0], b[1], b[2], b[3], b[4], b[5])
    )
    cursor.execute("DELETE FROM bookings WHERE booking_id=%s", (b[0],))
    cursor.execute("UPDATE rooms SET status='Available' WHERE room_id=%s", (b[1],))
    db.commit()

    load_rooms()
    load_bookings()
    load_checkout()

# ---------- UI INITIALIZATION ----------
root = tk.Tk()
root.geometry("1200x700")
root.title("Hotel Management System")

header = tk.Frame(root, height=60)
header.pack(fill="x")

title_lbl = tk.Label(header, text="Hotel Management System",
                     font=("Segoe UI", 20, "bold"))
title_lbl.pack(side="left", padx=20)

toggle_btn = tk.Button(header, text="Toggle Theme", command=toggle_theme)
toggle_btn.pack(side="right", padx=20)

stats_lbl = tk.Label(root, font=("Segoe UI", 12, "bold"))
stats_lbl.pack(pady=8)

frames, labels = [], []

# ---------- ROOMS TABLE ----------
room_frame = tk.LabelFrame(root, text="Room Availability")
room_frame.pack(fill="x", padx=12)
frames.append(room_frame)

room_table = ttk.Treeview(
    room_frame,
    columns=("Room","Type","Price","Status"),
    show="headings",
    height=6
)
for c in ("Room","Type","Price","Status"):
    room_table.heading(c, text=c)
room_table.pack(fill="x")

# COLOR TAGS: Green for Available, Red for Booked
room_table.tag_configure("avail", background="#d1fae5")  # green
room_table.tag_configure("book", background="#fee2e2")   # red

# ---------- BOOKING FORM ----------
book_frame = tk.LabelFrame(root, text="Book Room")
book_frame.pack(fill="x", padx=12, pady=6)
frames.append(book_frame)

room_id = tk.StringVar()
cname = tk.StringVar()
from_date = tk.StringVar()
to_date = tk.StringVar()

add_entry(book_frame, "Room", room_id)
add_entry(book_frame, "Name", cname)
add_entry(book_frame, "From", from_date, True)
add_entry(book_frame, "To", to_date, True)

tk.Button(book_frame, text="Book", command=book_room).pack(side="left", padx=10)

# ---------- BOOKINGS TABLE ----------
booking_table = ttk.Treeview(
    root, columns=("ID","Room","Name","From","To","Total"),
    show="headings", height=5
)
for c in ("ID","Room","Name","From","To","Total"):
    booking_table.heading(c, text=c)
booking_table.pack(fill="x", padx=12, pady=6)

# ---------- CHECKOUT FORM ----------
checkout_frame = tk.LabelFrame(root, text="Checkout")
checkout_frame.pack(fill="x", padx=12)
frames.append(checkout_frame)

checkout_id = tk.StringVar()
add_entry(checkout_frame, "Booking ID", checkout_id)

tk.Button(checkout_frame, text="Checkout", command=checkout_room).pack(side="left", padx=10)

# ---------- CHECKOUT TABLE ----------
checkout_table = ttk.Treeview(
    root, columns=("CID","BID","Room","Name","From","To","Amount"),
    show="headings", height=5
)
for c in ("CID","BID","Room","Name","From","To","Amount"):
    checkout_table.heading(c, text=c)
checkout_table.pack(fill="x", padx=12, pady=6)

if __name__ == "__main__":
    apply_theme()
    try:
        load_rooms()
        load_bookings()
        load_checkout()
    except Exception as e:
        print(f"Database connection notice: {e}")
    root.mainloop()

