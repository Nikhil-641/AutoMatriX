import { useState } from "react";

export const CopyButton = ({userId, zapId} : {userId: string, zapId: string}) => {
    const [copied, setCopied] = useState(false);

  const baseUrl = window.location.origin;
  const url = `${baseUrl}/hooks/catch/${userId}/${zapId}`;


  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <button
        onClick={handleCopy}
        className="px-3 py-1 bg-[#7540A9] text-white rounded text-sm"
      >
        {copied ? "Copied!" : "Copy Webhook"}
      </button>
    </div>
  )
}