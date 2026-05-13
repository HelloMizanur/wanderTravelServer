const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const app = express();
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const { MongoClient, ServerApiVersion } = require("mongodb");
const { AsyncLocalStorage } = require("node:async_hooks");
const uri = `mongodb+srv://${process.env.MONGO_USERNAME}:${process.env.Mongo_PASSWORD}@cluster0.erout5p.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    const database = client.db("wanderlust");
    const destinationsCollection = database.collection("destinations");

    app.get("/destinations", async (req, res) => {
      const result = await destinationsCollection.find().toArray();
      res.send(result);
    });

    app.post("/destinations", async (req, res) => {
      const newDestination = req.body;
      const result = await destinationsCollection.insertOne(newDestination);
      res.send(result);
    });
    const { ObjectId } = require("mongodb");

    app.put("/destinations/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const result = await destinationsCollection.updateOne(
          { _id: new ObjectId(id) },
          {
            $set: req.body,
          },
        );

        res.send(result);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });
    app.delete("/destinations/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const result = await destinationsCollection.deleteOne({
          _id: new ObjectId(id),
        });
        res.send(result);
      } catch (error) {
        res.status(500).send({ error: error.message });
      }
    });
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
