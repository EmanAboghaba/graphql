import {
  GraphQLObjectType,
  GraphQLID,
  GraphQLInt,
  GraphQLString,
  GraphQLError,
} from "graphql";
import { UserType } from "./type.js";
import Company from "../models/company.schema.js";
import User from "../models/user.schema.js";

export const Mutation = new GraphQLObjectType({
  name: "Mutation",
  fields: {
    addUser: {
      type: UserType,
      args: {
        firstName: { type: GraphQLString },
        age: { type: GraphQLInt },
        email: { type: GraphQLString },
        companyId: { type: GraphQLID },
      },
      async resolve(parent, args) {
        const { firstName, age, email, companyId } = args;

        let companyObjectId = null;

        if (companyId) {
          try {
            const company = await Company.findById(companyId);

            if (!company) {
              throw new GraphQLError(
                "Company not found. Please provide a valid companyId.",
                {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    invalidArgs: ["companyId"],
                    providedCompanyId: companyId,
                  },
                }
              );
            }
            companyObjectId = company._id;
          } catch (error) {
            if (error.name === "CastError" && error.path === "_id") {
              throw new GraphQLError(
                `Invalid company ID format: "${companyId}".`,
                {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    invalidArgs: ["companyId"],
                  },
                }
              );
            }

            throw error;
          }
        }

        const user = new User({
          firstName: firstName,
          age: age,
          email: email,
          companyId: companyObjectId,
        });

        try {
          const savedUser = await user.save();
          const populatedUser = await savedUser.populate("companyId");
          console.log("Populated User (after populate):", populatedUser);
          console.log("Populated User Company:", populatedUser.companyId);

          return populatedUser;
        } catch (error) {
          if (error.code === 11000) {
            if (error.keyPattern && error.keyPattern.email) {
              throw new GraphQLError("A user with this email already exists.", {
                extensions: {
                  code: "DUPLICATE_EMAIL",
                },
              });
            }

            throw new GraphQLError("Duplicate key error.", {
              extensions: {
                code: "DUPLICATE_KEY",
              },
            });
          }

          throw error;
        }
      },
    },
    deleteUser: {
      type: UserType,
      args: {
        id: { type: GraphQLID },
      },
      resolve(parent, args) {
        return User.findByIdAndRemove(args.id);
      },
    },
    updateUser: {
      type: UserType,
      args: {
        id: { type: GraphQLID },
        firstName: { type: GraphQLString },
        email: { type: GraphQLString },
        age: { type: GraphQLInt },
        companyId: { type: GraphQLID },
      },
      async resolve(parent, args) {
        const { id, firstName, email, age, companyId } = args;

        let updateFields = { firstName, email, age, companyId };
        if (companyId !== undefined) {
          let companyObjectId = null;
          try {
            const company = await Company.findById(companyId);
            if (!company) {
              throw new GraphQLError(
                "Company not found. Cannot update with invalid companyId.",
                {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    invalidArgs: ["companyId"],
                    providedCompanyId: companyId,
                  },
                }
              );
            }
            companyObjectId = company._id;
          } catch (error) {
            if (error.name === "CastError" && error.path === "_id") {
              throw new GraphQLError(
                `Invalid company ID format: "${companyId}".`,
                {
                  extensions: {
                    code: "BAD_USER_INPUT",
                    invalidArgs: ["companyId"],
                  },
                }
              );
            }
            throw error;
          }
          updateFields.companyId = companyObjectId;
        }

        try {
          console.log("UPDATE: User ID:", id);
          console.log(
            "UPDATE: Fields being sent to findByIdAndUpdate:",
            updateFields
          );

          const updatedUser = await User.findByIdAndUpdate(id, updateFields, {
            new: true,
            runValidators: true,
          });

          if (!updatedUser) {
            throw new GraphQLError("User not found for update.", {
              extensions: { code: "NOT_FOUND", invalidArgs: ["id"] },
            });
          }
          const populatedUser = await updatedUser.populate("companyId");

          console.log("UPDATE: Populated User Document:", populatedUser);
          console.log(
            "UPDATE: Populated Company Object:",
            populatedUser.companyId
          );

          return populatedUser;
        } catch (error) {
          if (error.code === 11000) {
            throw new GraphQLError("Duplicate key error during update.", {
              extensions: { code: "DUPLICATE_KEY" },
            });
          }
          throw error;
        }
      },
    },
  },
});
