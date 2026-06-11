import { NextResponse } from "next/server";
import { put } from "@vercel/blob";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const token = process.env.BLOB_READ_WRITE_TOKEN;

    // Local/mock development fallback
    if (!token || token.includes("mock") || token === "") {
      console.log("No valid Vercel Blob token found; falling back to mock upload.");
      
      // Select from a curated set of modern dashboard-style mock image links
      const mockImages = [
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80", // Chart/Tech
        "https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=800&auto=format&fit=crop&q=80", // Team/Business
        "https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=800&auto=format&fit=crop&q=80", // Work meeting
        "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=80", // Social media collab
        "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&auto=format&fit=crop&q=80"  // Dashboard mockup style
      ];
      
      const randomIndex = Math.floor(Math.random() * mockImages.length);
      // Wait a tiny bit to simulate upload network delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      return NextResponse.json({ url: mockImages[randomIndex] });
    }

    // Vercel Blob upload
    const blob = await put(file.name, file, {
      access: "public",
      token,
    });

    return NextResponse.json({ url: blob.url });
  } catch (error: any) {
    console.error("Vercel Blob upload error:", error);
    return NextResponse.json({ error: error.message || "Failed to upload file" }, { status: 500 });
  }
}
