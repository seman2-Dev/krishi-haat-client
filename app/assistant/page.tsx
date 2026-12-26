import Link from "next/link";
import { SectionLabel } from "../components/site-shell";
import { AssistantChat } from "../components/assistant-chat";
export const metadata = { title: "Harvest desk" };
export default function AssistantPage() { return <main id="main" className="assistant-page wrap"><SectionLabel number="THE HARVEST DESK / HERE TO HELP">A friendly place to ask</SectionLabel><div className="assistant-layout"><div><h1>Curious about<br/>the <em>season?</em></h1><p>Ask what is growing, where a harvest comes from, or how the market works. The Harvest Desk uses KrishiHaat’s open harvest listings to keep answers grounded.</p><Link className="under-link" href="/batches">Explore the open harvests <span>↗</span></Link></div><section className="assistant-card"><div className="assistant-card-top"><span className="assistant-seal">kh</span><span><b>THE HARVEST DESK</b><small>GOOD QUESTIONS WELCOME</small></span><i className="live-dot"/></div><AssistantChat/></section></div></main>; }
