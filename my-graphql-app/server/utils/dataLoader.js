import DataLoader from "dataloader";
import Company from "../models/company.schema.js";
import User from "../models/user.schema.js";
export const usersCompanyLoader = () =>
  new DataLoader(async (companyIds) => {
    const uniqueIds = [...new Set(companyIds)];
    const companies = await Company.find({ _id: { $in: uniqueIds } });
    return companyIds.map(
      (id) => companies.find((company) => company.id.toString() === id) || null
    );
  });

export const companiesUsersLoader = () =>
  new DataLoader(async (companyIds) => {
    const uniqueIds = [...new Set(companyIds)];
    const users = await User.find({ _id: { $in: uniqueIds } });
    return companyIds.map(
      (id) => users.filter((user) => user.companyId.toString() === id) || []
    );
  });
