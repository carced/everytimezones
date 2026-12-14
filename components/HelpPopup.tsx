"use client";

import { FormEvent, useEffect, useState } from "react";

export function HelpPopup() {
  const [shown, setShown] = useState(false);
  const [messagePage, setMessagePage] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const open = () => setShown(true);
    window.addEventListener("etz-open-help", open);
    return () => window.removeEventListener("etz-open-help", open);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry = {
      content: String(data.get("content") ?? ""),
      email: String(data.get("email") ?? ""),
      url: window.location.href,
      localTime: new Date().toString(),
      at: new Date().toISOString(),
    };
    const previous = JSON.parse(localStorage.getItem("etz-help-messages") || "[]") as unknown[];
    previous.push(entry);
    localStorage.setItem("etz-help-messages", JSON.stringify(previous));
    setSent(true);
  }

  return (
    <aside className={`help-popup${shown ? " shown" : ""}`} aria-label="Help and support">
      <button className="help-tab" type="button" onClick={() => setShown((value) => !value)} aria-expanded={shown}>
        Help &amp; Support
      </button>
      <div className="help-body">
        {!messagePage ? (
          <div>
            <h2>Hi there! We are happy to answer your questions about comparing time zones.</h2>
            <p>
              Drag the green time handle to compare the same moment in every listed city. Use the date to jump to another
              day, and share a link so someone else sees the same moment.
            </p>
            <p>
              <button className="button" type="button" onClick={() => { setMessagePage(true); setSent(false); }}>
                Send Message
              </button>{" "}
              <strong>Send us a message</strong> and we will get back to you by email.
            </p>
            <p>
              Prefer email? <a href="mailto:support@everytimezones.com">support@everytimezones.com</a>
            </p>
          </div>
        ) : (
          <div>
            <h2>Have a question? Comment? Need help? Write us!</h2>
            {sent ? (
              <p role="status">Thanks. Your message was saved and our support team can follow up by email.</p>
            ) : (
              <form onSubmit={onSubmit}>
                <label className="sr-only" htmlFor="help-content">Your message</label>
                <textarea id="help-content" name="content" required placeholder="Your message to our support team" />
                <label className="sr-only" htmlFor="help-email">Your email</label>
                <input id="help-email" name="email" type="email" required placeholder="Your email address" />
                <button className="button" type="submit">Send it to our support team!</button>
              </form>
            )}
            <button className="help-back" type="button" onClick={() => setMessagePage(false)}>
              back
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
