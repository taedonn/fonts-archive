import { getNextAuthUser, getOAuthUser, getOAuthUserInfo } from "@/fn/fnAuth";
import type { NextAuthOptions } from 'next-auth';
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import KakaoProvider from "next-auth/providers/kakao";
import NaverProvider from "next-auth/providers/naver";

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

export default NextAuth(authOptions);