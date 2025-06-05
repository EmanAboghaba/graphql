import express from "express";
import { graphqlHTTP } from "express-graphql";
import connectDB from "./database/connection.js";
import dotenv from "dotenv";
import { GraphQLSchema } from "graphql";
import { RootQuery } from "./schemas/query.js";
import { Mutation } from "./schemas/mutation.js";
import { usersCompanyLoader } from "./utils/dataLoader.js";
import cors from "cors"; // <--- IMPORT THIS LINE

dotenv.config();
connectDB();

const app = express();

app.use(cors());

app.use(express.json());

const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation,
});

app.use(
  "/graphql",
  graphqlHTTP((req, res) => {
    return {
      schema,
      graphiql: {
        headerEditorEnabled: true,
      },
      context: {
        // token: req.headers.authorization,
        usersCompanyLoader: usersCompanyLoader(),
      },
    };
  })
);

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}/graphql`);
});
