"""A* (A-Star) Pathfinding Algorithm in Python (@azmyacode)"""
import heapq


def heuristic(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])


def astar(grid, start, goal):
    rows, cols = len(grid), len(grid[0])
    open_set = [(0, start)]
    came_from = {}
    g_score = {start: 0}

    while open_set:
        _, current = heapq.heappop(open_set)
        if current == goal:
            path = []
            while current in came_from:
                path.append(current)
                current = came_from[current]
            return [start] + path[::-1]

        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = current[0] + dr, current[1] + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0:
                tentative_g = g_score[current] + 1
                if tentative_g < g_score.get((nr, nc), float("inf")):
                    came_from[(nr, nc)] = current
                    g_score[(nr, nc)] = tentative_g
                    f_score = tentative_g + heuristic((nr, nc), goal)
                    heapq.heappush(open_set, (f_score, (nr, nc)))
    return None


if __name__ == "__main__":
    maze = [
        [0, 0, 0, 1, 0, 0, 0],
        [0, 1, 0, 1, 0, 1, 0],
        [0, 1, 0, 0, 0, 1, 0],
        [0, 0, 1, 1, 0, 0, 0],
        [1, 0, 0, 0, 0, 1, 0],
    ]
    start, goal = (0, 0), (4, 6)
    route = astar(maze, start, goal)
    route_set = set(route or [])

    for r, row in enumerate(maze):
        line = ""
        for c, val in enumerate(row):
            if (r, c) == start:
                line += "S "
            elif (r, c) == goal:
                line += "G "
            elif (r, c) in route_set:
                line += "* "
            else:
                line += "# " if val == 1 else ". "
        print(line)
    print(f"\nShortest path length: {len(route) - 1} steps")
