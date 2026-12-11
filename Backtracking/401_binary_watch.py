class Solution:
    def readBinaryWatch(self, turnedOn: int) -> list[str]:
        # 10 LEDs: indices 0-3 are hours (1, 2, 4, 8), indices 4-9 are minutes (1, 2, 4, 8, 16, 32)
        values = [("h", 1), ("h", 2), ("h", 4), ("h", 8),
                  ("m", 1), ("m", 2), ("m", 4), ("m", 8), ("m", 16), ("m", 32)]
        result = []

        def backtrack(start: int, remaining: int, hour: int, minute: int) -> None:
            # prune: an invalid time can never become valid by turning more LEDs on
            if hour > 11 or minute > 59:
                return
            if remaining == 0:
                result.append(f"{hour}:{minute:02d}")
                return
            for i in range(start, len(values)):
                kind, v = values[i]
                # choose -> explore (hour/minute are passed by value, so no explicit un-choose)
                if kind == "h":
                    backtrack(i + 1, remaining - 1, hour + v, minute)
                else:
                    backtrack(i + 1, remaining - 1, hour, minute + v)

        backtrack(0, turnedOn, 0, 0)
        return result


if __name__ == "__main__":
    s = Solution()
    print(sorted(s.readBinaryWatch(1)))  # ['0:01','0:02','0:04','0:08','0:16','0:32','1:00','2:00','4:00','8:00']
    print(s.readBinaryWatch(9))          # []
