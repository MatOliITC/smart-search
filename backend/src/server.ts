import {PORT} from "./config.ts";
import app from "./app.ts";
import {enqueueUnfinishedDocuments} from "./services/indexing.service.ts";

enqueueUnfinishedDocuments();

app.listen(PORT, () => {
  console.log(`App listen on port: ${PORT}`);
});
