import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import KakaoProvider from "next-auth/providers/kakao";
import NaverProvider from "next-auth/providers/naver";
import prisma from "./prisma";
const bcrypt = require('bcrypt');

/**
 * next-auth credentials 로그인
 * @param {any} credentials
 * @returns {Promise<ISessionUser | null>}
 */
const getNextAuthUser = async (credentials: any): Promise<ISessionUser | null> => {
  const user = await prisma.fontsUser.findFirst({
    select: {
      user_no: true,
      user_id: true,
      user_pw: true,
      user_name: true,
      user_email_confirm: true,
      auth: true,
      profile_img: true,
      public_img: true,
      protected: true,
    },
    where: {
      user_id: credentials.email,
      user_email_confirm: true,
      auth: "credentials",
    }
  });

  if (user !== null && bcrypt.compareSync(credentials.password, user.user_pw)) {
    let sessionUser: ISessionUser | null = null;

    // Session의 기본 키 값과 동일하게 맞춰줌
    sessionUser = {
      id: user.user_no,
      email: user.user_id,
      name: user.user_name,
      image: user.profile_img,
      public_img: user.public_img,
      protected: user.protected,
      provider: user.auth
    }
    return sessionUser;
  }
  else return null;
}

/**
 * next-auth oauth 로그인
 * @param {any} user
 * @param {any} account
 * @returns {Promise<boolean>}
 */
const getOAuthUser = async (user: any, account: any): Promise<boolean> => {
  const OAuthUser = await prisma.fontsUser.findFirst({
    select: {
      user_id: true,
      user_pw: true,
      user_name: true,
      auth: true,
      profile_img: true,
    },
    where: {
      user_id: user.email,
      auth: account.provider,
    }
  });

  if (OAuthUser === null) { // OAuth 유저가 등록이 안되어 있으면 OAuth 유저 등록
    await prisma.fontsUser.create({
      data: {
        user_name: user.name === undefined ? user.email.split("@")[0] : user.name,
        user_id: user.email,
        user_pw: "",
        user_email_token: "",
        user_email_confirm: true,
        auth: account.provider,
        profile_img: user.image === undefined ? "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg" : user.image,
        public_img: "/fonts-archive-base-profile-img-" + (Math.floor(Math.random() * 6) + 1) + ".svg"
      }
    });
    return true;
  } else if (OAuthUser.profile_img !== user.image) { // OAuth 프로필 이미지랑 등록된 프로필 이미지랑 다르면 프로필 이미지 업데이트
    await prisma.fontsUser.updateMany({
      where: {
        user_id: user.email,
        auth: account.provider,
      },
      data: { profile_img: user.image }
    });
    return true;
  } else return true; // OAuth 유저가 등록되어 있고 프로필 이미지도 일치하면 return true
}

/**
 * next-auth oauth 고객 정보 조회
 * @param {any} user
 * @param {any} account
 * @returns {Promise<IOAuthUser | null>}
 */
const getOAuthUserInfo = async (user: any, account: any): Promise<IOAuthUser | null> => {
  const OAuthUser = await prisma.fontsUser.findFirst({
    select: {
      user_no: true,
      user_id: true,
      user_name: true,
      auth: true,
      protected: true,
      public_img: true,
    },
    where: {
      user_id: user.email,
      auth: account.provider,
    }
  });
  return OAuthUser;
}

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: "Username", type: "text", placeholder: "아이디를 입력해 주세요." },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        const user: any = await getNextAuthUser(credentials);
        if (user) return user;
        else return null;
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_OAUTH_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_OAUTH_CLIENT_PW as string,
    }),
    NaverProvider({
      clientId: process.env.NAVER_OAUTH_CLIENT_ID as string,
      clientSecret: process.env.NAVER_OAUTH_CLIENT_PW as string,
    }),
    KakaoProvider({
      clientId: process.env.KAKAO_OAUTH_CLIENT_ID as string,
      clientSecret: process.env.KAKAO_OAUTH_CLIENT_PW as string,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_OAUTH_CLIENT_ID as string,
      clientSecret: process.env.GITHUB_OAUTH_CLIENT_PW as string,
    })
  ],
  callbacks: {
    async signIn({ user, account }: any) {
      if (account.provider === "credentials") {
        return true;
      } else {
        const hasUser = await getOAuthUser(user, account);
        return hasUser;
      }
    },
    async jwt({ token, user, account }: any) {
      if (user) {
        if (account.provider === "credentials") {
          Object.assign(token, {
            sub: user.id,
            provider: account.provider,
            protected: user.protected,
            public_img: user.public_img,
          });
        } else {
          const OAuthUser = await getOAuthUserInfo(user, account);
          if (OAuthUser) {
            Object.assign(token, {
              name: user.name === undefined ? OAuthUser.user_name : user.name,
              sub: OAuthUser.user_no,
              provider: account.provider,
              protected: OAuthUser.protected,
              public_img: OAuthUser.public_img,
            });
          }
        }
      }
      return token;
    },
    async session({ session, token }: any) {
      if (session?.user) {
        Object.assign(session.user, {
          name: token.name,
          id: token.sub,
          provider: token.provider,
          protected: token.protected,
          public_img: token.public_img,
        });
      }
      return session;
    }
  }
}