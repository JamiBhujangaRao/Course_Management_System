import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import logoImage from "@assets/generated_images/minimalist_educational_platform_logo_abstract_book_shape.png";

// --- Types ---
export interface User {
  id: string;
  name: string;
  email: string;
  role: "student" | "instructor";
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  price: number;
  tags: string[];
}

// --- Mock Data ---
let USERS: User[] = [
  { id: "1", name: "Alice Johnson", email: "alice@example.com", role: "student" },
  { id: "2", name: "Dr. Bob Smith", email: "bob@example.com", role: "instructor" },
];

let COURSES: Course[] = [
  {
    id: "1",
    title: "Introduction to React Design",
    description: "Learn how to build beautiful interfaces with React and Tailwind CSS. We will cover typography, color theory, and layout composition.",
    instructor: "Dr. Bob Smith",
    price: 49.99,
    tags: ["Design", "React", "Frontend"],
  },
  {
    id: "2",
    title: "Advanced TypeScript Patterns",
    description: "Master generics, utility types, and advanced inference techniques to write type-safe and robust applications.",
    instructor: "Sarah Lee",
    price: 79.99,
    tags: ["TypeScript", "Advanced", "Coding"],
  },
  {
    id: "3",
    title: "UI/UX Principles for Developers",
    description: "A comprehensive guide to user experience design for software engineers. Learn to think like a designer.",
    instructor: "Alex Chen",
    price: 59.99,
    tags: ["UX", "Design", "Theory"],
  },
];

// --- Mock API Helpers ---
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const api = {
  // Auth
  login: async (email: string): Promise<User> => {
    await delay(500);
    const user = USERS.find((u) => u.email === email);
    if (!user) throw new Error("Invalid credentials");
    // Simulate session
    localStorage.setItem("mock_user_id", user.id);
    return user;
  },
  register: async (name: string, email: string): Promise<User> => {
    await delay(500);
    if (USERS.some((u) => u.email === email)) throw new Error("Email already exists");
    const newUser: User = { id: Math.random().toString(36).substr(2, 9), name, email, role: "student" };
    USERS.push(newUser);
    localStorage.setItem("mock_user_id", newUser.id);
    return newUser;
  },
  logout: async () => {
    await delay(200);
    localStorage.removeItem("mock_user_id");
  },
  getCurrentUser: async (): Promise<User | null> => {
    await delay(200);
    const id = localStorage.getItem("mock_user_id");
    if (!id) return null;
    return USERS.find((u) => u.id === id) || null;
  },

  // Courses
  getCourses: async (): Promise<Course[]> => {
    await delay(400);
    return [...COURSES];
  },
  getCourse: async (id: string): Promise<Course | undefined> => {
    await delay(300);
    return COURSES.find((c) => c.id === id);
  },
  createCourse: async (course: Omit<Course, "id">): Promise<Course> => {
    await delay(600);
    const newCourse = { ...course, id: Math.random().toString(36).substr(2, 9) };
    COURSES.push(newCourse);
    return newCourse;
  },
  updateCourse: async (id: string, updates: Partial<Course>): Promise<Course> => {
    await delay(600);
    const index = COURSES.findIndex((c) => c.id === id);
    if (index === -1) throw new Error("Course not found");
    COURSES[index] = { ...COURSES[index], ...updates };
    return COURSES[index];
  },
  deleteCourse: async (id: string): Promise<void> => {
    await delay(400);
    COURSES = COURSES.filter((c) => c.id !== id);
  },
};

export { logoImage };
