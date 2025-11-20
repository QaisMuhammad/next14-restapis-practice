import connect from "@/app/lib/db";
import User from "@/app/lib/models/user";
import { NextResponse } from "next/server";
import { Types } from "mongoose";
import Category from "@/app/lib/models/category";


export const PATCH = async (
  request: Request,
  { params }: { params: Promise<{ category: string }> }
) => {
    const resolvedParams = await params;
    const categoryId = resolvedParams.category;
    try{
        const body = await request.json();
        const { title } = body;
        const {searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");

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
        await connect();

        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 400 }
            );
        }
        const category = await Category.findOne({ _id: categoryId, user: userId });
        
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found for this user" }),
                { status: 404 }
            );
        }
        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            { title },
            { new: true }
        );
        return new NextResponse (
            JSON.stringify({ message: "Category Updated Successfully", category: updatedCategory }),
            { status: 200 }
        )

    }catch (error: any) {
        return new NextResponse("Error Updating Category: "+ error.message , {
            status: 500,
        });
    }
}

export const DELETE = async (
  request: Request,
  { params }: { params: Promise<{ category: string }> }) => {
    const resolvedParams = await params;
    const categoryId = resolvedParams.category;
    try{
        const {searchParams } = new URL(request.url);
        const userId = searchParams.get("userId");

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

        await connect();
        const user = await User.findById(userId);
        if(!user){
            return new NextResponse(
                JSON.stringify({ message: "User not found in the Database" }),
                { status: 400 }
            );
        }
        const category = await Category.findOne({ _id: categoryId, user: userId });
        if(!category){
            return new NextResponse(
                JSON.stringify({ message: "Category not found for this user" }),
                { status: 404 }
            );
        }
        await Category.findByIdAndDelete(categoryId);
        return new NextResponse (
            JSON.stringify({ message: "Category Deleted Successfully" }),
            { status: 200 }
        )

    }catch (error: any) {
        return new NextResponse("Error Deleting Category: "+ error.message , {
            status: 500,
        });
    }
  }