import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '#models';
import type { RequestHandler } from 'express';
import type { authLoginSchema, authRegisterSchema } from '#schemas';
import type z from 'zod';
import { accessCookieOpts, refreshCookieOpts, signAccessToken, signRefreshToken } from '#utils';

type RegisterDTO = z.infer<typeof authRegisterSchema>;
type LoginDTO = z.infer<typeof authLoginSchema>;

/*------------------------------- REGISTER ------------------------------*/
export const register: RequestHandler<unknown, { message: string; user: any; token: string }, RegisterDTO> = async (
  req,
  res
) => {
  const { name, email, password } = req.body;

  const userExist = await User.exists({ email });

  if (userExist) {
    throw new Error('Registration failed', { cause: { status: 400 } });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hash
  });

  const accessToken = signAccessToken({
    jti: user._id.toString(),
    roles: user.roles
  });

  res.cookie('accessToken', accessToken, accessCookieOpts).status(201).json({
    message: 'registered successfuly',
    user: user,
    token: accessToken
  });

  /*const token = signAccessToken({
    jti: user._id.toString(),
    roles: user.roles
  });

  /*const token = jwt.sign({ jti: user._id }, process.env.ACCESS_JWT_SECRET!, {
    expiresIn: '1h',
    issuer: process.env.JWT_ISSUER
  });*/

  /*res
    .cookie('accessToken', token, {
      httpOnly: true,
      maxAge: ACCESS_TTL_SEC * 1000
    })
    .status(201)
    .json({
      message: 'registered successfuly',
      user: user,
      token
    });*/
  //res.status(201).json({messsage: 'registered successfuly', user: user, token: token})
};

/*------------------------------- LOGIN ------------------------------*/
export const login: RequestHandler<
  unknown,
  { message: string; user: any; accessToken: string; refreshToken: string },
  LoginDTO
> = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new Error('Invalid credentials', { cause: { status: 401 } });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error('Invalid credentials', { cause: { status: 401 } });

  const accessToken = signAccessToken({
    jti: user._id.toString(),
    roles: user.roles,
    ver: user.tokenVersion
  });

  const refreshToken = signRefreshToken({
    jti: user._id.toString(),
    roles: user.roles,
    ver: user.tokenVersion
  });

  const { password: _, ...userWithoutPassword } = user.toObject();
  /*setAuthCookies(res, token);
  res.status(201).json(...User);*/

  res
    .cookie('accessToken', accessToken, accessCookieOpts)
    .cookie('refreshToken', refreshToken, refreshCookieOpts)
    .status(201)
    .json({
      message: 'Logged in',
      user: userWithoutPassword,
      accessToken,
      refreshToken
    });
};

/*------------------------------- REFRESH TOKEN ------------------------------*/
export const refresh: RequestHandler<unknown, { message: string; accessToken: string; refreshToken: string }> = async (
  req,
  res,
  next
) => {
  const token = req.cookies?.refreshToken;

  if (!token) return next(new Error('No refresh token provided', { cause: { status: 401 } }));

  let payload: jwt.JwtPayload & { jti: string; ver?: number };

  try {
    payload = jwt.verify(token, process.env.REFRESH_JWT_SECRET!) as any;
  } catch (error) {
    return next(new Error('Invalid refresh token', { cause: { status: 401 } }));
  }

  const user = await User.findById(payload.jti).select('+tokenVersion');
  if (!user) return next(new Error('something went wrong during /refresh', { cause: { status: 401 } }));

  if (payload.ver !== undefined && payload.ver !== user.tokenVersion) {
    return next(new Error('Refresh token has been revoked', { cause: { status: 401 } }));
  }

  const newAccess = signAccessToken({
    jti: user._id.toString(),
    roles: user.roles,
    ver: user.tokenVersion
  });

  const newRefresh = signRefreshToken({
    jti: user._id.toString(),
    roles: user.roles
  });

  res
    .cookie('accessToken', newAccess, accessCookieOpts)
    .cookie('refreshToken', newRefresh, refreshCookieOpts)
    .json({ message: 'refreshed', accessToken: newAccess, refreshToken: newRefresh });
};

/*------------------------------- LOGOUT & ME ------------------------------*/
export const logout: RequestHandler = async (req, res) => {
  res.clearCookie('accessToken').clearCookie('refreshToken').json({ message: 'Logout successfuly' });
};

/*------------------------------- LOGOUT ALL DEVICES ------------------------------*/
export const logoutAll: RequestHandler = async (req, res) => {
  const userId = req.user?.id;

  if (!userId) {
    throw new Error('unauthorized', { cause: { status: 400 } });
  }

  await User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });

  res.clearCookie('accessToken').clearCookie('refreshToken').json({ message: 'Logout from all devices successfuly' });
};

/*------------------------------- ME ------------------------------*/
export const me: RequestHandler<unknown, { user: any }> = async (req, res) => {
  const userId = req.user?.id;
  const user = await User.findById(userId);

  if (!user) throw new Error('User not found', { cause: { status: 404 } });

  res.json({ user });
};
