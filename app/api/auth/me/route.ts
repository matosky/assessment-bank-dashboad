import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 })
    }

    // Decode mock JWT token
    const payload = JSON.parse(Buffer.from(token, "base64").toString())

    // Check if token is expired
    if (Date.now() > payload.exp) {
      cookieStore.delete("auth-token")
      return NextResponse.json({ error: "Token expired" }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        id: payload.userId,
        email: payload.email,
        name: payload.name,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 })
  }
}
