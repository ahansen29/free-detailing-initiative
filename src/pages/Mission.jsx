import { Link } from "react-router";
import Pop from "../components/Pop.jsx";
import { usePage } from "../lib/usePage.js";

// Anthony's story, in his words. Keep each chapter short.
const CHAPTERS = [
  { title: "The military", text: "I served five years in the Air Force. The biggest thing it taught me: the measure of your character is how you treat other people." },
  { title: "The business, and the burnout", text: "I got out in 2022 with a dream of running my own detailing business. No business plan. I figured I'd work it out as I went. A year later, I was burned out." },
  { title: "The idea in the garage", text: "Then one day I was cleaning out my garage and an idea hit me. What if I detailed cars for free, for people who really need it, and filmed it? I was never in it for the money. I was in it for the moment someone sees their car and lights up." },
  { title: "Why I film it", text: "Telling these stories is my creative outlet. Every car has a person behind it, and every person has a story worth sharing." }
];

const ROADMAP = [
  { when: "Now", title: "Free details, filmed and shared", text: "Detailing cars for free around Buckeye and the West Valley, and sharing the stories." },
  { when: "Next", title: "A free maintenance plan", text: "Free upkeep for anyone who wants it, kept going by donations that pay for more free details." },
  { when: "Then", title: "Become a 501(c)(3) nonprofit", text: "Free details for veterans and families in need, with support from the community." },
  { when: "The big goal", title: "Hire and train detailers", text: "Steady pay, benefits and a sense of purpose for veterans experiencing homelessness and young people who need a fresh start." }
];

export default function Mission() {
  usePage("My story", "A veteran who burned out on the detailing business and found the joy again by detailing cars for free.");
  return (
    <>
      <section className="hero">
        <div className="wrap narrow">
          <span className="eyebrow">My story</span>
          <h1>Why I detail cars <span className="swipe">for free</span></h1>
          <p className="lead">A clean car won't fix everything. But it can make someone's whole week.</p>
        </div>
      </section>

      <section className="section tint-1">
        <div className="wrap">
          <ol className="chapters">
            {CHAPTERS.map((c, i) => (
              <Pop as="li" key={c.title} className="chapter">
                <span className="chapter-num" aria-hidden="true">0{i + 1}</span>
                <h2>{c.title}</h2>
                <p className="lead">{c.text}</p>
              </Pop>
            ))}
          </ol>
        </div>
      </section>

      <section className="section tint-2" aria-labelledby="roadmap-heading">
        <div className="wrap">
          <h2 id="roadmap-heading">Where this is going</h2>
          <p className="lead">The goal is to turn Free Detail Guy into a 501(c)(3) nonprofit.</p>
          <div className="grid grid--4">
            {ROADMAP.map((r) => (
              <Pop key={r.when} className="card">
                <span className="eyebrow">{r.when}</span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </Pop>
            ))}
          </div>
          <div className="btn-row">
            <Link className="btn" to="/nominate">Nominate a car</Link>
            <Link className="btn btn--secondary" to="/support">Support the mission</Link>
          </div>
        </div>
      </section>
    </>
  );
}
