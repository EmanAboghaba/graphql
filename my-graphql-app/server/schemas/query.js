import { GraphQLObjectType, GraphQLID, GraphQLList } from "graphql";
import { UserType, CompanyType } from "./type.js";
import User from "../models/user.schema.js";
import Company from "../models/company.schema.js";
export const RootQuery = new GraphQLObjectType({
  name: "RootQueryType",
  fields: {
    user: {
      type: UserType,
      args: { id: { type: GraphQLID } },
      resolve(parent, args) {
        return User.findById(args.id);
      },
    },
    users: {
      type: new GraphQLList(UserType),
      resolve(parent, args) {
        // if (context.token !== "12345") {
        //   throw new Error("Unauthorized access");
        // }
        return User.find();
      },
    },
    company: {
      type: CompanyType,
      args: { id: { type: GraphQLID } },
      resolve(parent, args) {
        return Company.findById(args.id);
      },
    },
    companies: {
      type: new GraphQLList(CompanyType),
      resolve() {
        return Company.find();
      },
    },
  },
});
