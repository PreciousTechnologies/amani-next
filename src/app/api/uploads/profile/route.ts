import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { promises as fs } from 'fs';
import path from 'path';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get('file');
    
    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, message: 'No file uploaded' }, { status: 400 });
    }

    const blob = file as Blob;
    const mime = blob.type || 'application/octet-stream';
    
    // Only allow image uploads
    if (!mime.startsWith('image/')) {
      return NextResponse.json({ success: false, message: 'Only image uploads are allowed' }, { status: 400 });
    }

    const arrayBuffer = await blob.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Size limit: 2MB for profile images
    if (buffer.length > 2 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: 'Image size must be less than 2MB' }, { status: 413 });
    }

    // Get file extension from mime type
    const ext = mime.split('/')[1] || 'png';
    const fileName = `profile_${session.user.id}_${Date.now()}.${ext}`;

    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'profiles');
    await fs.mkdir(uploadsDir, { recursive: true });
    
    // Remove old profile image if exists
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { profileImage: true }
    });

    if (user?.profileImage) {
      const oldImagePath = path.join(process.cwd(), 'public', user.profileImage);
      try {
        await fs.unlink(oldImagePath);
      } catch (error) {
        // Old image doesn't exist, ignore error
        console.log('Could not delete old profile image:', error);
      }
    }

    // Save new image
    const filePath = path.join(uploadsDir, fileName);
    await fs.writeFile(filePath, buffer);

    // Update user profile image path in database
    const urlPath = `/uploads/profiles/${fileName}`;
    await prisma.user.update({
      where: { id: session.user.id },
      data: { profileImage: urlPath }
    });

    return NextResponse.json({ 
      success: true, 
      url: urlPath,
      message: 'Profile image updated successfully'
    });
    
  } catch (error) {
    console.error('Profile image upload error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to upload profile image' 
    }, { status: 500 });
  }
}

// Delete profile image
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user?.id) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    // Get current user's profile image
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { profileImage: true }
    });

    if (user?.profileImage) {
      // Delete image file
      const imagePath = path.join(process.cwd(), 'public', user.profileImage);
      try {
        await fs.unlink(imagePath);
      } catch (error) {
        console.log('Could not delete profile image file:', error);
      }

      // Update database
      await prisma.user.update({
        where: { id: session.user.id },
        data: { profileImage: null }
      });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Profile image removed successfully' 
    });

  } catch (error) {
    console.error('Profile image delete error:', error);
    return NextResponse.json({ 
      success: false, 
      message: 'Failed to remove profile image' 
    }, { status: 500 });
  }
}
