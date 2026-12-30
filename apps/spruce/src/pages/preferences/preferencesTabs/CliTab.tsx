import { InlineCode } from "@via-ds/components/typography";
import styles from "./CliTab.module.css";
import {
  AuthenticationCard,
  DownloadCard,
  NodeList,
  VerifyCard,
} from "./cliTab/index";

export const CliTab = () => (
  <div className={styles.container}>
    <NodeList list={list} />
  </div>
);

const list = [
  {
    title: "Download the Command-Line Client.",
    child: <DownloadCard />,
  },
  {
    title: (
      <>
        Move the command-line client to somewhere in your PATH. On many systems
        this will be <InlineCode>/usr/local/bin</InlineCode>.
      </>
    ),
  },
  {
    title: (
      <>
        Ensure the client is executable using <InlineCode>chmod +x</InlineCode>.
      </>
    ),
  },
  {
    title: "Download the authentication file.",
    child: <AuthenticationCard />,
  },
  {
    title: (
      <>
        Move the authentication file to{" "}
        <InlineCode>~/.evergreen.yml</InlineCode>.
      </>
    ),
  },
  {
    title: "Make sure you are good to go!",
    child: <VerifyCard />,
  },
];
