declare namespace App {
  interface Locals {
    learningInteractiveIds?: Set<string>;
    testerContent?: import("./utils/siteContent.ts").SiteContent;
  }
}
