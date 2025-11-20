import connect from "@/app/lib/db";
import User from "@/app/lib/models/user";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import Category from "@/app/lib/models/category";
import { request } from "http";
import Blog from "@/app/lib/models/blog";

export const GET = async (
  request: Request,
  { params }: { params: Promise<{ blog: string }> }) => {
        const resolvedParams = await params;
        const blogId = resolvedParams.blog;
    try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const categoryId = searchParams.get("categoryId");

        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Category Id" }),
                { status: 400 }
            );
        }
        if(!blogId || !Types.ObjectId.isValid(blogId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Blog Id" }),
                { status: 400 }
            );
        }
        await connect();
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 404 }
            );
        }
        const category = await Category.findById(categoryId);
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found" }),
                { status: 404 }
            );
        }
        const blog = await Blog.findOne({ 
            _id: blogId,
            user: userId, 
            category: categoryId 
        });
        if(!blog){ 
            return new NextResponse(
                JSON.stringify({ message: "Blog not found for this user in the specified category" }),
                { status: 404 }
            );
        }
        return new NextResponse(
            JSON.stringify({ message: "Blog fetched successfully", blog }),
            { status: 200 }
        );

    }catch (error: any) {
        return new NextResponse(
            JSON.stringify({ message: "Error Fetching Blog", error: error.message }),
            { status: 500 }
        );
    }
  };
  

  export const PATCH = async (
    request: Request,
    { params }: { params: Promise<{ blog: string }> }) => {
        const resolvedParams = await params;
        const blogId = resolvedParams.blog;
        try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const categoryId = searchParams.get("categoryId");
        const body = await request.json();
        const { title, description } = body;

        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Category Id" }),
                { status: 400 }
            );
        }
        if(!blogId || !Types.ObjectId.isValid(blogId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Blog Id" }),
                { status: 400 }
            );
        }
        await connect();
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 404 }
            );  
        }
        const category = await Category.findById(categoryId);
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found" }),
                { status: 404 }
            );  
        }
        const blog = await Blog.findOneAndUpdate(
            { _id: blogId, user: userId, category: categoryId },
            { title, description },
            { new: true }
        );
        if(!blog){ 
            return new NextResponse(
                JSON.stringify({ message: "Blog not found for this user in the specified category" }),
                { status: 404 }
            );
        }
        return new NextResponse(
            JSON.stringify({ message: "Blog updated successfully", blog }),
            { status: 200 }
        );

        }catch (error: any) {
        return new NextResponse(
            JSON.stringify({ message: "Error Updating Blog", error: error.message }),
            { status: 500 }
        );
    }
    }

    export const DELETE = async (
      request: Request,
      { params }: { params: Promise<{ blog: string }> }) => {
        const resolvedParams = await params;
        const blogId = resolvedParams.blog;
        try{
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");
        const categoryId = searchParams.get("categoryId");  
        if(!userId || !Types.ObjectId.isValid(userId)){
            return new NextResponse(
                JSON.stringify({ message: "Invalid or Missing userId" }),
                { status: 400 }
            );
        }
        if(!categoryId || !Types.ObjectId.isValid(categoryId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Category Id" }),
                { status: 400 }
            );
        }
        if(!blogId || !Types.ObjectId.isValid(blogId)){
            return new NextResponse(
                JSON.stringify({ message: "Missing or Invalid Blog Id" }),
                { status: 400 }
            );
        }
        await connect();
        const user = await User.findById(userId);   
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 404 }
            );  
        }
        const category = await Category.findById(categoryId);
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found" }),
                { status: 404 }
            );  
        }
        const blog = await Blog.findOneAndDelete(
            { _id: blogId, user: userId,  category: categoryId }
        );  
        if(!blog){ 
            return new NextResponse(
                JSON.stringify({ message: "Blog not found for this user in the specified category" }),
                { status: 404 }
            );
        }
        return new NextResponse(
            JSON.stringify({ message: "Blog deleted successfully" }),
            { status: 200 }
        );

        }catch (error: any) {
            return new NextResponse(
                JSON.stringify({ message: "Error Deleting Blog", error: error.message }),
                { status: 500 }
            );
        }
      }