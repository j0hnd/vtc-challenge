<?php

namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class SpaController extends AbstractController
{
    #[Route('/', name: 'spa_root')]
    #[Route('/{path}', name: 'spa_catch_all', requirements: ['path' => '^(?!api).+'])]
    public function index(): Response
    {
        return $this->render('spa/index.html.twig');
    }
}