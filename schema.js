// Q.85
const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type Query {
    _empty: String
  }

  type Mutation {
    add(a: Int!, b: Int!): Int!
  }
`;

const resolvers = {
  Mutation: {
    add: (_, { a, b }) => a + b,
  },
};

module.exports = { typeDefs, resolvers };
