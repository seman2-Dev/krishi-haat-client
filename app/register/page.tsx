import Image from "next/image";
import { RegisterForm } from "../components/auth-forms";
export const metadata = { title: "Join KrishiHaat" };
export default function RegisterPage() { return <main id="main" className="auth-page auth-register wrap"><div className="auth-photo"><Image src="/images/vegetables.jpg" alt="A freshly gathered basket of vegetables" fill sizes="40vw"/><div><span>GOOD THINGS GROW TOGETHER</span><p>For the people who grow food, and the people who love it.</p></div></div><section className="auth-form"><p className="eyebrow">A SEAT AT THE TABLE</p><h1>Come grow<br/><em>with us.</em></h1><p className="auth-sub">Create your account to meet growers and follow the season.</p><RegisterForm /></section></main>; }
