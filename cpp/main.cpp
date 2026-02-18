#include <emscripten.h>
#include <cstring>
#include <vector>

const int WIDTH = 200;
const int HEIGHT = 200;
const int SIZE = WIDTH * HEIGHT;

std::vector<int> current_board(SIZE, 0);
std::vector<int> next_board(SIZE, 0);

extern "C" {    
    EMSCRIPTEN_KEEPALIVE
    void initGame() {
        for(int i = 0 ;i < SIZE; i++){
            current_board[i] = (rand() % 2);
        }
    }
    EMSCRIPTEN_KEEPALIVE
    int* getBoard(){
        return current_board.data();
    }
    EMSCRIPTEN_KEEPALIVE
    void step() {
        for (int y = 0; y < HEIGHT; y++) {
            for (int x = 0; x < WIDTH; x++) {
                int index = y * WIDTH + x;
                int neighbors = 0;

                for (int dy = -1; dy <= 1; dy++) {
                    for (int dx = -1; dx <= 1; dx++) {
                        if (dx == 0 && dy == 0) continue;
                        int nx = (x + dx + WIDTH) % WIDTH;
                        int ny = (y + dy + HEIGHT) % HEIGHT;
                        
                        if (current_board[ny * WIDTH + nx] == 1) {
                            neighbors++;
                        }
                    }
                }

                int alive = current_board[index];

                if (alive && (neighbors < 2 || neighbors > 3)) {
                    next_board[index] = 0; // Morre
                } else if (!alive && neighbors == 3) {
                    next_board[index] = 1; // Nasce
                } else {
                    next_board[index] = alive; // Mantém estado
                }
            }
        }
        std::memcpy(current_board.data(), next_board.data(), SIZE * sizeof(int));
    }

}