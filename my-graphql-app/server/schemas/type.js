import {
  GraphQLObjectType,
  GraphQLString,
  GraphQLID,
  GraphQLInt,
  GraphQLList,
} from "graphql";
import Company from "../models/company.schema.js";
import User from "../models/user.schema.js";
import { usersCompanyLoader } from "../utils/dataLoader.js";

export const CompanyType = new GraphQLObjectType({
  name: "Company",
  fields: () => ({
    id: { type: GraphQLID },
    name: { type: GraphQLString },
    slogan: { type: GraphQLString },
    users: {
      type: new GraphQLList(UserType),
      resolve(parent, args, context) {
        return User.find({ companyId: parent.id });
      },
    },
  }),
});

export const UserType = new GraphQLObjectType({
  name: "User",
  fields: () => ({
    id: { type: GraphQLID },
    firstName: { type: GraphQLString },
    age: { type: GraphQLInt },
    email: { type: GraphQLString },
    company: {
      type: CompanyType,
      resolve(parent, args, context) {
        const companyId = parent.companyId;

        if (!companyId) {
          return null;
        }
        return context.usersCompanyLoader.load(companyId.toString());
      },
    },
  }),
});
