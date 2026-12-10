import Reader from "./reader";

export default function Home() {
  // Live feeds load separately so a slow or failed source cannot block navigation.
  return <Reader />;
}
