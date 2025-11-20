import { Input } from "@/components/ui/input"
import { useState } from "react"

export const EmailSelector = ({ setMetadata }: { setMetadata: (params: any) => void }) => {
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="text"
        placeholder="To"
        onChange={(e) => {
          const value = e.target.value;
          setEmail(value);
          setMetadata({ email: value, body });
        }}
      />
      <Input
        type="text"
        placeholder="Body"
        onChange={(e) => {
          const value = e.target.value;
          setBody(value);
          setMetadata({ email, body: value });
        }}
      />
    </div>
  );
};


export const SolanaSelector = ({ setMetadata }: { setMetadata: (params: any) => void }) => {
  const [amount, setAmount] = useState("");
  const [address, setAddress] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="text"
        placeholder="To"
        onChange={(e) => {
          const value = e.target.value;
          setAddress(value);
          setMetadata({ amount, address: value });
        }}
      />
      <Input
        type="text"
        placeholder="Amount"
        onChange={(e) => {
          const value = e.target.value;
          setAmount(value);
          setMetadata({ amount: value, address });
        }}
      />
    </div>
  );
};


export const DiscordSelector = ({ setMetadata }: { setMetadata: (params: any) => void }) => {
  const [webhookUrl, setWebhookUrl] = useState("");
  const [message, setMessage] = useState("");

  return (
    <div className="flex flex-col gap-2">
      <Input
        type="text"
        placeholder="Discord webhook URL"
        onChange={(e) => {
          const value = e.target.value;
          setWebhookUrl(value);
          setMetadata({ webhookUrl: value, message });
        }}
      />

      <Input
        type="text"
        placeholder="Message"
        onChange={(e) => {
          const value = e.target.value;
          setMessage(value);
          setMetadata({ webhookUrl, message: value });
        }}
      />
    </div>
  );
};