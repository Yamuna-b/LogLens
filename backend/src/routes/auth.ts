import { Router } from "express";
import { UserRole } from "@prisma/client";
import { prisma } from "../prisma.js";
import { hashPassword, requireAuth, signToken, verifyPassword, type AuthenticatedRequest } from "../auth.js";
import { loginSchema, registerSchema } from "../schemas/auth.js";

export const authRouter = Router();

export const DEMO_USER_EMAIL = "demo@loglens.dev";
export const DEMO_USER_PASS = "LogLensDemo!23";
export const GUEST_USER_EMAIL = "guest@loglens.dev";

function publicUser(u: { id: string; name: string; email: string; role: UserRole; createdAt: Date }) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  };
}

authRouter.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash: hashPassword(parsed.data.password),
        role: UserRole.ENGINEER,
      },
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.status(201).json({ token, user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    let user = await prisma.user.findUnique({ where: { email } });

    if (!user && email === DEMO_USER_EMAIL) {
      user = await prisma.user.create({
        data: {
          name: "Demo Engineer",
          email: DEMO_USER_EMAIL,
          passwordHash: hashPassword(DEMO_USER_PASS),
          role: UserRole.ENGINEER,
        },
      });
    }

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    res.json({ token, user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});

authRouter.post("/guest", async (_req, res, next) => {
  try {
    let guest = await prisma.user.findUnique({ where: { email: GUEST_USER_EMAIL } });
    if (!guest) {
      guest = await prisma.user.create({
        data: {
          name: "Guest SRE",
          email: GUEST_USER_EMAIL,
          passwordHash: hashPassword("guest-session-readonly-pass"),
          role: UserRole.GUEST,
        },
      });
    }

    const token = signToken({
      sub: guest.id,
      email: guest.email,
      name: guest.name,
      role: guest.role,
    });

    res.json({ token, user: publicUser(guest) });
  } catch (e) {
    next(e);
  }
});

authRouter.get("/me", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) {
      res.status(401).json({ error: "Account no longer exists" });
      return;
    }
    res.json({ user: publicUser(user) });
  } catch (e) {
    next(e);
  }
});
