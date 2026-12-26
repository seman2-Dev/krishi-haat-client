import Image from "next/image";
import { LoginForm } from "../components/auth-forms";
export const metadata = { title: "Log in" };
export default function LoginPage() { return <main id="main" className="auth-page wrap"><div className="auth-photo"><Image src="/images/grower.jpg" alt="A grower in a mango orchard" fill sizes="40vw"/><div><span>GROWN HERE / FOR HERE</span><p>Good food has a way of bringing people closer.</p></div></div><section className="auth-form"><p className="eyebrow">WELCOME BACK TO THE TABLE</p><h1>Good to see<br/><em>you again.</em></h1><p className="auth-sub">Log in to find your account and follow the season.</p><LoginForm /></section></main>; }
