package com.vit.demo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/results")
@CrossOrigin(origins = "*")
public class ResultController {

    @Autowired
    private ResultRepository repository;

    @PostMapping
    public Result createResult(@RequestBody Result result) {
        result.calculateResults();
        return repository.save(result);
    }

    @GetMapping
    public List<Result> getAllResults() {
        return repository.findAll();
    }
}