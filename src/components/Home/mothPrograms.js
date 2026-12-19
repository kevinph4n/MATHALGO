// Chương trình C++ mà con moth ở trang chủ "viết" ra (BinaryMoth.js): mỗi vòng 1 FILE TRỌN VẸN, lần lượt.
// Thêm / sửa ở đây. Quy ước để khung hình nào cũng đọc ra code có nghĩa:
//   - file hoàn chỉnh, chạy được (đã thử: g++ -std=c++17 -Wall -Wextra, main trả về 0)
//   - chú thích dùng /* ... */ (kg dùng //: chữ chảy liền theo hình con moth, // sẽ "nuốt" luôn code phía sau)
//   - dài khoảng 1300-1700 ký tự (đếm sau khi bỏ thụt lề): ngắn quá thì chữ to, con moth bị thô;
//     dài quá thì chữ nhỏ quá (cỡ chữ tự chọn sao cho cả file vừa khít hình con moth)
export const MOTH_PROGRAMS = [
  {
    name: 'number_theory',
    code: `/* number_theory.cpp: fast power, extended Euclid, modular inverse, sieve */
#include <vector>
using u64 = unsigned long long;
/* a^n mod m in O(log n) multiplications */
u64 power(u64 a, u64 n, u64 m) {
  u64 result = 1 % m;
  a %= m;
  while (n > 0) {
    if (n & 1) result = result * a % m; /* lowest bit set: multiply */
    a = a * a % m;                      /* square the base */
    n >>= 1;                            /* drop the lowest bit */
  }
  return result;
}
/* find x, y with a*x + b*y = gcd(a, b) */
long long ext_gcd(long long a, long long b, long long &x, long long &y) {
  if (b == 0) { x = 1; y = 0; return a; }
  long long x1, y1;
  long long g = ext_gcd(b, a % b, x1, y1);
  x = y1;
  y = x1 - (a / b) * y1;
  return g;
}
/* a * inverse(a) = 1 (mod m), exists only if gcd(a, m) = 1 */
long long inverse(long long a, long long m) {
  long long x, y;
  if (ext_gcd(a, m, x, y) != 1) return -1;
  return ((x % m) + m) % m;
}
/* every prime up to n in O(n log log n) */
std::vector<int> primes_up_to(int n) {
  std::vector<bool> composite(n + 1, false);
  std::vector<int> primes;
  for (int i = 2; i <= n; ++i) {
    if (composite[i]) continue;
    primes.push_back(i);                /* i survived: it is prime */
    for (long long j = 1LL * i * i; j <= n; j += i)
      composite[j] = true;              /* cross out multiples of i */
  }
  return primes;
}
int main() {
  const u64 MOD = 1000000007;
  bool ok = power(2, 10, MOD) == 1024;  /* 10 steps become 4 */
  ok = ok && power(3, MOD - 1, MOD) == 1; /* Fermat: 3^(p-1) = 1 mod p */
  ok = ok && inverse(3, 11) == 4;       /* 3 * 4 = 12 = 1 (mod 11) */
  std::vector<int> p = primes_up_to(100);
  ok = ok && p.size() == 25 && p.back() == 97;
  return ok ? 0 : 1;
}`,
  },
  {
    name: 'log_n',
    code: `/* log_n.cpp: three classic O(log n) algorithms */
#include <vector>
using u64 = unsigned long long;
const u64 MOD = 1000000007;
/* 1) n-th Fibonacci number: raise [[1,1],[1,0]] to the n-th power */
struct Mat { u64 a, b, c, d; };
Mat mul(Mat x, Mat y) {
  return { (x.a * y.a + x.b * y.c) % MOD, (x.a * y.b + x.b * y.d) % MOD,
           (x.c * y.a + x.d * y.c) % MOD, (x.c * y.b + x.d * y.d) % MOD };
}
u64 fib(u64 n) {
  Mat result = {1, 0, 0, 1}, base = {1, 1, 1, 0}; /* identity, step */
  while (n > 0) {
    if (n & 1) result = mul(result, base);
    base = mul(base, base);
    n >>= 1;
  }
  return result.b;
}
/* 2) binary search: first index i with a[i] >= target */
int lower_bound_index(const std::vector<int> &a, int target) {
  int lo = 0, hi = (int)a.size();       /* answer lies in [lo, hi] */
  while (lo < hi) {
    int mid = lo + (hi - lo) / 2;       /* no overflow, unlike (lo+hi)/2 */
    if (a[mid] < target) lo = mid + 1;  /* answer is right of mid */
    else hi = mid;                      /* mid may be the answer */
  }
  return lo;
}
/* 3) integer square root: largest r with r * r <= n */
u64 isqrt(u64 n) {
  u64 lo = 0, hi = 1ULL << 32;
  while (hi - lo > 1) {
    u64 mid = lo + (hi - lo) / 2;
    if (mid * mid <= n) lo = mid; else hi = mid;
  }
  return lo;
}
int main() {
  std::vector<int> a = {1, 3, 3, 5, 8, 13, 21};
  bool ok = fib(10) == 55 && fib(50) == 12586269025ULL % MOD;
  ok = ok && lower_bound_index(a, 3) == 1 && lower_bound_index(a, 4) == 3;
  ok = ok && isqrt(99) == 9 && isqrt(1000000) == 1000;
  return ok ? 0 : 1;
}`,
  },
];
