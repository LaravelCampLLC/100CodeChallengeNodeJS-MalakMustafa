// 86. TypeScript: types
const users: Users[] = [
  { id: '1', name: 'Ali', email: 'ali@example.com' },
];

const firstUser = users[0];
if (firstUser) {
  function getUserEmail(u: Users): string {
    return u.email;
  }

  console.log(getUserEmail(firstUser));
}